import { useEffect, useState } from 'react';
import { X, Trash2, ShoppingBag, Truck, MapPin, CheckCircle, CreditCard, Lock } from 'lucide-react';
import { CartItem } from '../types';
import { CLUB_INFO } from '../data/products';
import PayPalCardCheckout from './PayPalCardCheckout';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartDrawerProps) {
  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'pickup'>('shipping');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentPopup, setPaymentPopup] = useState<'paypal' | 'card' | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('paypal') === 'cancel') {
      setCheckoutError('PayPal payment was cancelled. Your cart is still saved and you can try again.');
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }
    if (params.get('paypal') !== 'success') return;
    const orderId = params.get('token');
    if (!orderId) {
      setCheckoutError('PayPal payment reference is missing. Please contact the shop.');
      return;
    }
    let active = true;
    setPaymentLoading(true);
    fetch('/.netlify/functions/paypal-capture-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId })
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'PayPal payment could not be verified.');
        if (!active) return;
        setOrderComplete(data.orderId);
        onClearCart();
        window.history.replaceState({}, '', window.location.pathname);
      })
      .catch((error) => {
        if (active) setCheckoutError(error.message || 'PayPal payment could not be verified.');
      })
      .finally(() => { if (active) setPaymentLoading(false); });
    return () => { active = false; };
  }, []);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (acc, item) => acc + (item.unitPrice + item.customizationFee) * item.quantity,
    0
  );

  const shippingCost = deliveryMethod === 'pickup' || subtotal >= 80 ? 0 : 4.90;
  const grandTotal = subtotal + shippingCost;

  const handleCheckout = async () => {
    setCheckoutError(null);
    setPaymentLoading(true);
    try {
      const response = await fetch('/.netlify/functions/paypal-create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cartItems, deliveryMethod })
      });
      const data = await response.json();
      if (!response.ok || !data.approvalUrl) throw new Error(data.error || 'PayPal checkout could not be started.');
      window.location.assign(data.approvalUrl);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'PayPal checkout could not be started.');
      setPaymentLoading(false);
    }
  };

  return (
    <div
      id="cart-drawer-backdrop"
      className="fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-xs flex justify-end transition-opacity duration-300 animate-in fade-in"
      onClick={onClose}
    >
      <div
        id="cart-drawer-panel"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cart Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 bg-neutral-50/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-neutral-800" />
            <h3 className="font-bold text-neutral-900 text-base">
              Vereins-Warenkorb ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Order Complete Notification Screen */}
        {orderComplete ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h4 className="text-xl font-bold text-neutral-900">
              Vielen Dank für deine Bestellung!
            </h4>
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-600 w-full max-w-xs space-y-1">
              <p className="font-semibold text-neutral-800">Bestellnummer: {orderComplete}</p>
              <p>
                {deliveryMethod === 'pickup'
                  ? `Bereit zur Abholung: ${CLUB_INFO.pickupPoint}`
                  : 'Wird nach individueller Veredelung direkt an dich versendet.'}
              </p>
            </div>
            <p className="text-xs text-neutral-500 max-w-xs">
              Deine PayPal-Zahlung wurde erfolgreich bestätigt. Deine Bestellung wurde sicher an den Verein übermittelt.
            </p>
            <button
              type="button"
              onClick={() => {
                setOrderComplete(null);
                onClose();
              }}
              className="mt-4 px-6 py-2.5 bg-neutral-900 text-white rounded-xl text-xs font-semibold hover:bg-neutral-800 transition-colors"
            >
              Weiter im Vereinsshop stöbern
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          /* Empty Cart State */
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-3 text-neutral-500">
            <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="font-semibold text-neutral-800 text-sm">
              Dein Vereinswarenkorb ist noch leer
            </div>
            <p className="text-xs max-w-xs leading-relaxed">
              Wähle dein Trikot, Kurzhosen oder Socken aus und personalisiere es mit deinem Namen und Nummer.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
            >
              Zum Team-Shop
            </button>
          </div>
        ) : (
          /* Cart Items List */
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-neutral-200">
            {cartItems.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-3.5">
                {/* Product image */}
                <div
                  className="w-20 h-24 rounded-xl border border-neutral-200 bg-white overflow-hidden shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: item.productImageUrl ? '#ffffff' : item.selectedColor.hex }}
                >
                  {item.productImageUrl ? (
                    <img
                      src={item.productImageUrl}
                      alt={item.productName}
                      className="w-full h-full object-contain p-1"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.parentElement?.classList.add('bg-neutral-100');
                      }}
                    />
                  ) : (
                    <span className="text-[11px] font-bold" style={{ color: item.selectedColor.textColor }}>
                      {item.selectedSize}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="text-xs font-bold text-neutral-900 leading-tight">
                      {item.productName}
                    </h5>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="text-neutral-400 hover:text-red-600 transition-colors p-1 -mr-1"
                      title="Entfernen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-[11px] text-neutral-500 mt-1 space-y-0.5">
                    <div>Farbe: {item.selectedColor.name} • Größe: {item.selectedSize}</div>
                    {item.customization.playerName && (
                      <div className="font-medium text-blue-700">
                        Name: {item.customization.playerName.toUpperCase()}
                        {item.customization.playerNumber && ` #${item.customization.playerNumber}`}
                      </div>
                    )}
                    {item.customization.initials && (
                      <div className="text-neutral-600">
                        Initialen: {item.customization.initials.toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Quantity & Price */}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50 text-xs">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="px-2 py-0.5 text-neutral-600 hover:bg-neutral-200 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-2 font-medium text-neutral-800">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="px-2 py-0.5 text-neutral-600 hover:bg-neutral-200 transition-colors"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-neutral-900">
                        {((item.unitPrice + item.customizationFee) * item.quantity).toFixed(2)} €
                      </div>
                      {item.customizationFee > 0 && (
                        <div className="text-[10px] text-neutral-400">
                          inkl. {item.customizationFee.toFixed(2)} € Flock
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Checkout Summary */}
        {!orderComplete && cartItems.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-neutral-50/80 space-y-4">
            {/* Delivery Option Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-800 flex items-center justify-between">
                <span>Lieferart / Übergabe</span>
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`p-2 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                    deliveryMethod === 'pickup'
                      ? 'border-purple-600 bg-white ring-1 ring-purple-600 text-neutral-900'
                      : 'border-neutral-200 bg-white/60 text-neutral-600 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-purple-700" />
                    <span>Vereinsabholung</span>
                  </div>
                  <span className="text-[10px] text-purple-700 font-medium">0,00 € (Happinger Str. 77)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('shipping')}
                  className={`p-2 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                    deliveryMethod === 'shipping'
                      ? 'border-purple-600 bg-white ring-1 ring-purple-600 text-neutral-900'
                      : 'border-neutral-200 bg-white/60 text-neutral-600 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <Truck className="w-3.5 h-3.5 text-neutral-700" />
                    <span>Postversand</span>
                  </div>
                  <span className="text-[10px] text-neutral-500">
                    {subtotal >= 80 ? 'Kostenlos ab 80 €' : '4,90 € DHL · kostenlos ab 80 €'}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
              Kostenloser Versand ab 80,00 € Bestellwert. {subtotal < 80 ? `Noch ${(80 - subtotal).toFixed(2).replace('.', ',')} € bis zum kostenlosen Versand.` : 'Deine Bestellung wird versandkostenfrei geliefert!'}
            </div>

            {/* Calculations */}
            <div className="space-y-1.5 text-xs text-neutral-600 pt-1 border-t border-neutral-200/60">
              <div className="flex justify-between">
                <span>Zwischensumme (inkl. 19% MwSt.)</span>
                <span>{subtotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between">
                <span>Versandkosten</span>
                <span>{shippingCost === 0 ? 'Kostenlos' : `${shippingCost.toFixed(2)} €`}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-neutral-900 pt-1 border-t border-neutral-200">
                <span>Gesamtsumme</span>
                <span>{grandTotal.toFixed(2)} €</span>
              </div>
            </div>

            {/* PayPal checkout */}
            <div className="space-y-2 pt-2 border-t border-neutral-200/60">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-purple-700" />
                  <span>Sichere Zahlung mit PayPal</span>
                </label>
                <span className="text-sm font-extrabold italic text-[#003087]">PayPal</span>
              </div>
              <p className="text-[11px] leading-relaxed text-neutral-500">
                Du wirst sicher zu PayPal weitergeleitet. Dort kannst du mit deinem PayPal-Konto oder den dort angebotenen Zahlungsmethoden bezahlen.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => { setCheckoutError(null); setPaymentPopup('paypal'); }}
                className="w-full py-3 bg-[#0070ba] text-white rounded-xl text-xs font-bold hover:bg-[#005ea6] transition-all shadow-sm"
              >
                Mit PayPal bezahlen
              </button>
              <button
                type="button"
                onClick={() => { setCheckoutError(null); setPaymentPopup('card'); }}
                className="w-full py-3 bg-white border border-neutral-300 text-neutral-800 rounded-xl text-xs font-bold hover:bg-neutral-100 transition-all shadow-sm"
              >
                <CreditCard className="w-4 h-4 inline-block mr-2" />Mit Kredit- oder Debitkarte bezahlen
                <span className="ml-2 text-neutral-500 font-semibold">VISA · Mastercard</span>
              </button>
            </div>

            {paymentPopup && (
              <div
                className="fixed inset-0 z-[70] bg-neutral-950/60 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setPaymentPopup(null)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={paymentPopup === 'paypal' ? 'PayPal-Zahlung' : 'Kartenzahlung'}
                  className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl p-5 space-y-4 animate-in zoom-in-95 duration-200"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="Fenster schließen"
                    onClick={() => setPaymentPopup(null)}
                    className="absolute right-3 top-3 w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:bg-neutral-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="pr-8">
                    <h3 className="text-base font-bold text-neutral-900">
                      {paymentPopup === 'paypal' ? 'Sicher mit PayPal bezahlen' : 'Mit Kredit- oder Debitkarte bezahlen'}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Gesamtbetrag: {grandTotal.toFixed(2)} €
                    </p>
                  </div>
                  {paymentPopup === 'paypal' ? (
                    <>
                      <p className="text-xs text-neutral-600">Du wirst zur sicheren PayPal-Zahlungsseite weitergeleitet, um die Zahlung abzuschließen.</p>
                      <button
                        type="button"
                        onClick={() => { setPaymentPopup(null); void handleCheckout(); }}
                        disabled={paymentLoading}
                        className="w-full py-3 bg-[#0070ba] text-white rounded-xl text-sm font-bold hover:bg-[#005ea6] disabled:opacity-60"
                      >
                        {paymentLoading ? 'PayPal wird geöffnet …' : 'Weiter zu PayPal'}
                      </button>
                    </>
                  ) : (
                    <PayPalCardCheckout
                      items={cartItems}
                      deliveryMethod={deliveryMethod}
                      onSuccess={(id) => { setPaymentPopup(null); setOrderComplete(id); onClearCart(); setPaymentLoading(false); }}
                      onError={setCheckoutError}
                      onLoading={setPaymentLoading}
                    />
                  )}
                  {checkoutError && <p role="alert" className="text-xs text-red-600 text-center">{checkoutError}</p>}
                </div>
              </div>
            )}

            {checkoutError && <p role="alert" className="text-xs text-red-600 text-center">{checkoutError}</p>}

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sichere Zahlungsabwicklung über PayPal</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
