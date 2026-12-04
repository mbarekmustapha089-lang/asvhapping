const json = (statusCode: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });

export default async (request: Request): Promise<Response> => {
  if (request.method !== 'GET') return json(405, { error: 'Method not allowed' });
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const sessionId = new URL(request.url).searchParams.get('session_id');
  if (!secretKey || !sessionId || !/^cs_(test_|live_)?[A-Za-z0-9_]+$/.test(sessionId)) {
    return json(400, { error: 'Ungültige Zahlungsreferenz.' });
  }

  try {
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions/' + encodeURIComponent(sessionId), {
      headers: { Authorization: 'Bearer ' + secretKey }
    });
    const session = await response.json() as {
      id?: string;
      payment_status?: string;
      amount_total?: number;
      currency?: string;
      customer_details?: { email?: string | null; name?: string | null };
      payment_intent?: string | { id?: string } | null;
      shipping_details?: { name?: string | null; address?: { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null; country?: string | null } | null } | null;
    };
    if (!response.ok) return json(502, { error: 'Zahlungsstatus konnte nicht geprüft werden.' });
    return json(200, {
      paid: session.payment_status === 'paid',
      sessionId: session.id,
      amountTotal: session.amount_total,
      currency: session.currency,
      customerEmail: session.customer_details?.email || '',
      customerName: session.customer_details?.name || '',
      shippingDetails: session.shipping_details || null,
      paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || ''
    });
  } catch (error) {
    console.error('Stripe session verification failed:', error);
    return json(502, { error: 'Zahlungsstatus konnte nicht geprüft werden.' });
  }
};

export const config: Config = { path: '/api/verify-checkout-session' };
