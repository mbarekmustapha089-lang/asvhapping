import { useState } from 'react';
import { X, Trash2, ShieldCheck, ArrowRight, ShoppingBag, Truck, MapPin, CheckCircle, CreditCard, Lock } from 'lucide-react';
import { CartItem } from '../types';
import { CLUB_INFO } from '../data/products';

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
  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'pickup'>('pickup');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderComplete, setOrderComplete] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (acc, item) => acc + (item.unitPrice + item.customizationFee) * item.quantity,
    0
  );

  const shippingCost = deliveryMethod === 'pickup' ? 0 : subtotal >= 50 ? 0 : 4.90;
  const grandTotal = subtotal + shippingCost;

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    setCheckoutError(null);
    try {
      sessionStorage.setItem('asv_pending_checkout', JSON.stringify({ items: cartItems, deliveryMethod }));
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryMethod,
          items: cartItems.map((item) => ({
            productId: item.productId,
            selectedSize: item.selectedSize,
            selectedColorName: item.selectedColor.name,
            quantity: item.quantity,
            customization: item.customization
          }))
        })
      });
      const result = await response.json();
      if (!response.ok || !result.url) {
        throw new Error(result.error || 'Stripe konnte nicht gestartet werden.');
      }
      window.location.assign(result.url);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'Bitte später erneut versuchen.');
      setIsCheckingOut(false);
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
              Eine Bestätigung und Veredelungsauftrag wurden an das Vereinskonto übermittelt.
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
                {/* Visual Color Pill */}
                <div
                  className="w-12 h-14 rounded-xl border flex flex-col items-center justify-center shrink-0"
                  style={{
                    backgroundColor: item.selectedColor.hex,
                    borderColor: item.selectedColor.borderHex
                  }}
                >
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: item.selectedColor.textColor }}
                  >
                    {item.selectedSize}
                  </span>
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
                    {subtotal >= 50 ? 'Kostenlos ab 50 €' : '4,90 € DHL'}
                  </span>
                </button>
              </div>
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

            {/* Payment Method - Exclusively Credit Card as requested */}
            <div className="space-y-2 pt-2 border-t border-neutral-200/60">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-purple-700" />
                  <span>Zahlungsart: Kreditkarte</span>
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-neutral-900 text-white tracking-wider">VISA</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-red-600 text-white tracking-wider">MC</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-blue-600 text-white tracking-wider">AMEX</span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-neutral-200 shadow-2xs flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-800 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-neutral-900">Sichere Zahlung über Stripe</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Deine Kartendaten gibst du erst auf der verschlüsselten Stripe-Zahlungsseite ein. Visa und Mastercard werden unterstützt.</p>
                </div>
              </div>
            </div>

            {/* Stripe Checkout Action */}
            <button
              type="button"
              disabled={isCheckingOut}
              onClick={handleCheckout}
              className="w-full py-3 bg-purple-950 text-white rounded-xl text-xs font-bold hover:bg-purple-900 transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-75 cursor-pointer"
            >
              {isCheckingOut ? (
                <span>Wird übermittelt...</span>
              ) : (
                <>
                  <span>Jetzt sicher mit Stripe bezahlen</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {checkoutError && <p role="alert" className="text-xs text-red-600 text-center">{checkoutError}</p>}

            {/* Safe badge */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sichere Kreditkartenzahlung direkt bei Stripe</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
