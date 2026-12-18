import { useEffect, useRef, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { CartItem } from '../types';

declare global {
  interface Window {
    paypal?: {
      FUNDING: { CARD: string };
      Buttons: (options: Record<string, unknown>) => {
        render: (selector: HTMLElement) => Promise<void>;
        close?: () => void;
      };
    };
  }
}

interface PayPalCardCheckoutProps {
  items: CartItem[];
  deliveryMethod: 'shipping' | 'pickup';
  onSuccess: (orderId: string) => void;
  onError: (message: string) => void;
  onLoading: (loading: boolean) => void;
}

export default function PayPalCardCheckout({
  items, deliveryMethod, onSuccess, onError, onLoading
}: PayPalCardCheckoutProps) {
  const buttonHost = useRef<HTMLDivElement>(null);
  const successRef = useRef(onSuccess);
  const errorRef = useRef(onError);
  const loadingRef = useRef(onLoading);
  successRef.current = onSuccess;
  errorRef.current = onError;
  loadingRef.current = onLoading;
  const [status, setStatus] = useState('Kreditkartenzahlung wird vorbereitet …');

  useEffect(() => {
    let cancelled = false;
    let buttons: { close?: () => void } | undefined;

    const start = async () => {
      try {
        const configResponse = await fetch('/.netlify/functions/paypal-config');
        const config = await configResponse.json();
        if (!configResponse.ok || !config.clientId) throw new Error(config.error || 'PayPal ist noch nicht vollständig eingerichtet.');

        if (!window.paypal) {
          await new Promise<void>((resolve, reject) => {
            const existing = document.querySelector<HTMLScriptElement>('script[data-paypal-card-sdk]');
            if (existing) {
              existing.addEventListener('load', () => resolve(), { once: true });
              existing.addEventListener('error', () => reject(new Error('PayPal konnte nicht geladen werden.')), { once: true });
              if (window.paypal) resolve();
              return;
            }
            const script = document.createElement('script');
            script.dataset.paypalCardSdk = 'true';
            script.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(config.clientId) + '&currency=EUR&intent=capture&components=buttons&enable-funding=card';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('PayPal konnte nicht geladen werden.'));
            document.head.appendChild(script);
          });
        }
        if (cancelled || !window.paypal || !buttonHost.current) return;

        buttons = window.paypal.Buttons({
          fundingSource: window.paypal.FUNDING.CARD,
          style: { layout: 'vertical', shape: 'rect', label: 'pay', height: 45 },
          createOrder: async () => {
            loadingRef.current(true);
            const response = await fetch('/.netlify/functions/paypal-create-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ items, deliveryMethod })
            });
            const data = await response.json();
            if (!response.ok || !data.orderId) throw new Error(data.error || 'Kreditkartenzahlung konnte nicht gestartet werden.');
            return data.orderId;
          },
          onApprove: async (data: { orderID: string }) => {
            const response = await fetch('/.netlify/functions/paypal-capture-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: data.orderID })
            });
            const result = await response.json();
            if (!response.ok || !result.ok) throw new Error(result.error || 'Die Kartenzahlung konnte nicht bestätigt werden.');
            successRef.current(result.orderId);
          },
          onCancel: () => {
            loadingRef.current(false);
            errorRef.current('Die Kartenzahlung wurde abgebrochen. Dein Warenkorb bleibt gespeichert.');
          },
          onError: (error: unknown) => {
            onLoading(false);
            errorRef.current(error instanceof Error ? error.message : 'Kreditkartenzahlung über PayPal ist derzeit nicht verfügbar.');
          }
        });
        await buttons.render(buttonHost.current);
        setStatus('');
      } catch (error) {
        if (!cancelled) setStatus(error instanceof Error ? error.message : 'Kreditkartenzahlung ist derzeit nicht verfügbar.');
      }
    };

    start();
    return () => {
      cancelled = true;
      buttons?.close?.();
    };
  }, [items, deliveryMethod]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-800">
        <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-purple-700" /> Mit Kredit- oder Debitkarte zahlen</span>
        <span className="font-bold text-neutral-600">VISA · Mastercard</span>
      </div>
      <div ref={buttonHost} />
      {status && <p className="text-[11px] text-neutral-500 text-center">{status}</p>}
      <p className="text-[10px] text-neutral-500 text-center">Kartenzahlung sicher verarbeitet durch PayPal. Verfügbarkeit abhängig von deinem PayPal-Konto.</p>
    </div>
  );
}
