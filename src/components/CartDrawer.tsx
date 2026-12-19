import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { Flavour } from '../data/flavours';
import { PouchAssetPack } from '../three/pouchArt';

export type PackSize = 'single' | 'pack3' | 'pack6';

export interface CartItem {
  key: string;
  flavour: Flavour;
  packSize: PackSize;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  flavours: Flavour[];
  assets: PouchAssetPack | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onAddQuick: (flavour: Flavour) => void;
  onClearCart: () => void;
}

export function getPackLabel(size: PackSize): string {
  if (size === 'pack3') return '3-Pack Trio (3 × 30g)';
  if (size === 'pack6') return '6-Pack Party Box (6 × 30g)';
  return 'Single Pack (30g)';
}

export function getPackUnitPrice(flavour: Flavour, size: PackSize): number {
  if (size === 'pack3') return flavour.pack3Price;
  if (size === 'pack6') return flavour.pack6Price;
  return flavour.price;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  flavours,
  assets,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onAddQuick,
  onClearCart,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setCheckedOut(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleClose = () => {
    onClose();
  };

  const subtotal = items.reduce(
    (sum, item) => sum + getPackUnitPrice(item.flavour, item.packSize) * item.quantity,
    0
  );
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal - discount);
  const freeShippingThreshold = 499;
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'STAYCRUNCHY' || code === 'POPPIN10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Try code STAYCRUNCHY for 10% off.');
    }
  };

  const handleCheckout = () => {
    setCheckedOut(true);
    onClearCart();
  };

  return (
    <dialog
      ref={dialogRef}
      className="cart-dialog"
      aria-labelledby="cart-dialog-title"
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      <div className="cart-sheet">
        <div className="cart-header">
          <div className="cart-title-row">
            <ShoppingBag size={22} strokeWidth={2.4} aria-hidden="true" />
            <h1 id="cart-dialog-title" className="cart-title disp">
              YOUR STASH ({items.reduce((s, i) => s + i.quantity, 0)})
            </h1>
          </div>
          <button
            type="button"
            className="cart-close-btn"
            onClick={handleClose}
            aria-label="Close cart drawer"
            autoFocus
          >
            <X size={20} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>

        {/* Free shipping progress */}
        {!checkedOut && (
          <div className="cart-shipping-bar">
            <p className="cart-shipping-text">
              {remainingForFree === 0
                ? 'Unlocked FREE express crunch delivery!'
                : `Add ₹${remainingForFree} more for FREE delivery`}
            </p>
            <div className="cart-progress-track">
              <div
                className="cart-progress-fill"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="cart-body">
          {checkedOut ? (
            <div className="cart-success-state">
              <div className="cart-success-icon">
                <CheckCircle2 size={44} strokeWidth={2.2} aria-hidden="true" />
              </div>
              <h2 className="disp">CRUNCH INCOMING!</h2>
              <p>
                Your POPPIN&apos; order is queued for small-batch dispatch. Stay
                crunchy!
              </p>
              <button
                type="button"
                className="btn-pop-dark"
                onClick={handleClose}
              >
                KEEP BROWSING
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-empty-state">
              <p className="cart-empty-title disp">YOUR BAG IS EMPTY.</p>
              <p className="cart-empty-sub">
                Start with a crowd favourite below or explore all 6 flavours.
              </p>
              <div className="cart-quick-picks">
                {flavours.slice(0, 3).map((flv) => (
                  <button
                    key={flv.id}
                    type="button"
                    className="cart-quick-chip"
                    style={{
                      backgroundColor: flv.color,
                      color: flv.onColor,
                    }}
                    onClick={() => onAddQuick(flv)}
                  >
                    <span>+ {flv.name}</span>
                    <span>₹{flv.price}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="cart-items-list">
              {items.map((item) => {
                const unitPrice = getPackUnitPrice(item.flavour, item.packSize);
                const thumb = assets?.frontDataUrls[item.flavour.id];
                return (
                  <li key={item.key} className="cart-item-row">
                    <div
                      className="cart-item-thumb"
                      style={{ backgroundColor: item.flavour.color }}
                    >
                      {thumb && (
                        <img src={thumb} alt={item.flavour.name} />
                      )}
                    </div>

                    <div className="cart-item-info">
                      <div className="cart-item-name disp">
                        {item.flavour.name}
                      </div>
                      <div className="cart-item-pack">
                        {getPackLabel(item.packSize)}
                      </div>

                      <div className="cart-item-controls">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease ${item.flavour.name} quantity`}
                          >
                            <Minus size={14} strokeWidth={2.6} />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase ${item.flavour.name} quantity`}
                          >
                            <Plus size={14} strokeWidth={2.6} />
                          </button>
                        </div>

                        <span className="cart-item-price disp">
                          ₹{unitPrice * item.quantity}
                        </span>

                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.flavour.name} from cart`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="cart-footer">
            <form className="cart-promo-form" onSubmit={applyPromo}>
              <label htmlFor="cart-promo-input" className="visually-hidden">
                Promo code
              </label>
              <input
                id="cart-promo-input"
                type="text"
                placeholder="Promo code (try STAYCRUNCHY)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button type="submit">APPLY</button>
            </form>
            {promoError && <p className="cart-promo-msg error">{promoError}</p>}
            {promoApplied && (
              <p className="cart-promo-msg ok">
                <Sparkles size={14} aria-hidden="true" /> STAYCRUNCHY applied (−10%)
              </p>
            )}

            <div className="cart-summary-rows">
              <div>
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {promoApplied && (
                <div className="cart-discount-row">
                  <span>Crunch Club (10% off)</span>
                  <span>−₹{discount}</span>
                </div>
              )}
              <div>
                <span>Delivery</span>
                <span>{remainingForFree === 0 ? 'FREE' : '₹49'}</span>
              </div>
              <div className="cart-total-row disp">
                <span>TOTAL</span>
                <span>₹{total + (remainingForFree === 0 ? 0 : 49)}</span>
              </div>
            </div>

            <button
              type="button"
              className="cart-checkout-btn disp"
              onClick={handleCheckout}
            >
              CHECKOUT NOW · ₹{total + (remainingForFree === 0 ? 0 : 49)}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
};
