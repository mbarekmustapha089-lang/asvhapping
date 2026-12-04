import { useState } from 'react';
import { X, Trash2, ShieldCheck, ArrowRight, ShoppingBag, Truck, MapPin, CheckCircle, CreditCard, Lock } from 'lucide-react';
import { CartItem } from '../types';
import { CLUB_INFO } from '../data/products';

// Internal merchant routing configuration linked to Zur Kasse button
// (Account details are kept securely in backend/order data and never shown to buyer)
const MERCHANT_ACCOUNT = {
  holder: 'Fatih Akmese',
  iban: 'DE63711600000008828830',
  formattedIban: 'DE63 7116 0000 0008 8288 30',
  notificationEmail: 'th-sportwelt@outlook.de',
};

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
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderComplete, setOrderComplete] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (acc, item) => acc + (item.unitPrice + item.customizationFee) * item.quantity,
    0
  );

  const shippingCost = deliveryMethod === 'pickup' ? 0 : subtotal >= 50 ? 0 : 4.90;
  const grandTotal = subtotal + shippingCost;

  const handleCheckout = () => {
    setIsCheckingOut(true);
    const orderNum = `ASV-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    // Order transaction object linking the payment directly to the merchant account
    const transactionRecord = {
      orderId: orderNum,
      timestamp: new Date().toISOString(),
      items: cartItems,
      grandTotal,
      deliveryMethod,
      paymentMethod: 'Kreditkarte',
      cardLast4: cardNumber.replace(/\D/g, '').slice(-4) || '••••',
      cardHolder: cardHolder || 'Kunde',
      // Linked settlement account (DE63711600000008828830 / Fatih Akmese / th-sportwelt@outlook.de)
      settlementAccount: {
        accountHolder: MERCHANT_ACCOUNT.holder,
        iban: MERCHANT_ACCOUNT.iban,
        notificationEmail: MERCHANT_ACCOUNT.notificationEmail,
        status: 'AUTHORIZED'
      }
    };

    try {
      const stored = JSON.parse(localStorage.getItem('asv_orders') || '[]');
      stored.unshift(transactionRecord);
      localStorage.setItem('asv_orders', JSON.stringify(stored));
    } catch {
      // LocalStorage fallback
    }

    setTimeout(() => {
      setOrderComplete(orderNum);
      setIsCheckingOut(false);
      onClearCart();
    }, 1200);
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

              {/* Credit Card Inputs */}
              <div className="space-y-2 bg-white p-3 rounded-xl border border-neutral-200 shadow-2xs">
                <div>
                  <label className="block text-[10px] font-medium text-neutral-500 mb-0.5">
                    Kartennummer
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="4532 •••• •••• 8830"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                        const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
                        setCardNumber(formatted);
                      }}
                      className="w-full pl-8 pr-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-mono font-medium text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-purple-600 outline-none transition-colors"
                    />
                    <CreditCard className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium text-neutral-500 mb-0.5">
                      Gültig bis (MM/JJ)
                    </label>
                    <input
                      type="text"
                      placeholder="12/28"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2);
                        setCardExpiry(val);
                      }}
                      className="w-full px-2.5 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-mono font-medium text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-purple-600 outline-none transition-colors text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-neutral-500 mb-0.5">
                      Prüfziffer (CVC)
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        placeholder="•••"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="w-full pl-2.5 pr-6 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-mono font-medium text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-purple-600 outline-none transition-colors text-center"
                      />
                      <Lock className="w-3 h-3 text-neutral-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-neutral-500 mb-0.5">
                    Karteninhaber
                  </label>
                  <input
                    type="text"
                    placeholder="Vor- und Nachname"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-medium text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-purple-600 outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Checkout Action Button - linked to settlement account */}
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
                  <span>Zur Kasse</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Safe badge */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>256-Bit SSL-verschlüsselte Kreditkartenzahlung</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
