import { PRODUCTS } from '../../src/data/products';

type IncomingItem = {
  productId: string;
  selectedSize: string;
  selectedColorName?: string;
  quantity: number;
  customization?: {
    playerName?: string;
    playerNumber?: string;
    initials?: string;
  };
};

const json = (statusCode: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });

export default async (request: Request): Promise<Response> => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return json(500, { error: 'Stripe ist noch nicht vollständig eingerichtet. Bitte STRIPE_SECRET_KEY in Netlify hinterlegen.' });

  try {
    const body = await request.json() as { items?: IncomingItem[]; deliveryMethod?: 'pickup' | 'shipping' };
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return json(400, { error: 'Der Warenkorb ist leer.' });
    }

    const deliveryMethod = body.deliveryMethod === 'shipping' ? 'shipping' : 'pickup';
    const lineItems: Array<{ name: string; description: string; unitAmount: number; quantity: number }> = [];
    let subtotal = 0;

    for (const item of body.items) {
      const product = PRODUCTS.find((entry) => entry.id === item.productId);
      const size = product?.sizes.find((entry) => entry.size === item.selectedSize);
      const quantity = Math.floor(Number(item.quantity));
      if (!product || !size || !size.available || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return json(400, { error: 'Ein Artikel oder eine Größe ist nicht mehr verfügbar. Bitte Warenkorb aktualisieren.' });
      }

      const unitPrice = Number(size.price ?? (size.isKids ? product.kidsPrice ?? product.price : product.adultPrice ?? product.price));
      const customization = item.customization || {};
      const playerName = String(customization.playerName || '').trim().slice(0, 30);
      const playerNumber = String(customization.playerNumber || '').trim().slice(0, 3);
      const initials = String(customization.initials || '').trim().slice(0, 5);
      const customizationFee = (playerName ? 4.50 : 0) + (playerNumber ? 3.50 : 0) + (initials ? (product.initialsInclusive ? 0 : 2.50) : 0);
      const amount = Math.round((unitPrice + customizationFee) * 100);
      const details = [
        'Größe: ' + item.selectedSize,
        playerName ? 'Name: ' + playerName : '',
        playerNumber ? 'Nummer: ' + playerNumber : '',
        initials ? 'Initialen: ' + initials : ''
      ].filter(Boolean).join(' · ');
      lineItems.push({
        name: product.name,
        description: [details, 'Farbe: ' + String(item.selectedColorName || product.colors[0]?.name || 'Vereinsfarbe').slice(0, 40)].filter(Boolean).join(' | '),
        unitAmount: amount,
        quantity
      });
      subtotal += (amount * quantity) / 100;
    }

    const shippingCost = deliveryMethod === 'pickup' ? 0 : subtotal >= 50 ? 0 : 4.90;
    if (shippingCost > 0) {
      lineItems.push({ name: 'DHL Versand', description: 'Versandkosten', unitAmount: 490, quantity: 1 });
    }

    const params = new URLSearchParams();
    params.set('mode', 'payment');
    params.set('payment_method_types[0]', 'card');
    params.set('billing_address_collection', 'required');
    if (deliveryMethod === 'shipping') params.set('shipping_address_collection[allowed_countries][0]', 'DE');
    params.set('customer_creation', 'always');
    params.set('success_url', (process.env.URL || new URL(request.url).origin) + '/?payment=success&session_id={CHECKOUT_SESSION_ID}');
    params.set('cancel_url', (process.env.URL || new URL(request.url).origin) + '/?payment=cancelled');
    params.set('metadata[delivery_method]', deliveryMethod);
    params.set('metadata[shop]', 'ASV Happing Vereinsshop');
    lineItems.forEach((item, index) => {
      params.set(`line_items[${index}][price_data][currency]`, 'eur');
      params.set(`line_items[${index}][price_data][product_data][name]`, item.name);
      params.set(`line_items[${index}][price_data][product_data][description]`, item.description.slice(0, 500));
      params.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitAmount));
      params.set(`line_items[${index}][quantity]`, String(item.quantity));
    });

    const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + secretKey,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params
    });
    const session = await stripeResponse.json() as { id?: string; url?: string; error?: { message?: string } };
    if (!stripeResponse.ok || !session.url) {
      console.error('Stripe Checkout session error:', session.error?.message || stripeResponse.status);
      return json(502, { error: 'Stripe konnte die Zahlung gerade nicht starten. Bitte später erneut versuchen.' });
    }
    return json(200, { url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Checkout creation failed:', error);
    return json(400, { error: 'Die Zahlung konnte nicht vorbereitet werden. Bitte Warenkorb prüfen.' });
  }
};

export const config: Config = { path: '/api/create-checkout-session' };
