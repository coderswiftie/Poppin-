import React, { useEffect, useRef, useState } from 'react';
import { Flame, Minus, Plus, RotateCw, ShoppingBag, Sparkles, X } from 'lucide-react';
import { Flavour } from '../data/flavours';
import { PouchAssetPack } from '../three/pouchArt';
import { PackSize, getPackUnitPrice } from './CartDrawer';

interface ProductDetailModalProps {
  flavour: Flavour | null;
  allFlavours: Flavour[];
  assets: PouchAssetPack | null;
  onClose: () => void;
  onSelectFlavour: (flavour: Flavour) => void;
  onAddToCart: (flavour: Flavour, qty: number, packSize: PackSize) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  flavour,
  allFlavours,
  assets,
  onClose,
  onSelectFlavour,
  onAddToCart,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [packSize, setPackSize] = useState<PackSize>('pack3');
  const [qty, setQty] = useState(1);
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (flavour) {
      setShowBack(false);
      setQty(1);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [flavour]);

  if (!flavour) {
    return <dialog ref={dialogRef} className="pdp-dialog" />;
  }

  const unitPrice = getPackUnitPrice(flavour, packSize);
  const frontUrl = assets?.frontDataUrls[flavour.id];
  const backUrl = assets?.backDataUrls[flavour.id];
  const otherFlavours = allFlavours.filter((f) => f.id !== flavour.id).slice(0, 3);

  const handleAdd = () => {
    onAddToCart(flavour, qty, packSize);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="pdp-dialog"
      aria-labelledby="pdp-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="pdp-shell">
        <button
          type="button"
          className="pdp-close-btn"
          onClick={onClose}
          aria-label="Close product detail view"
          autoFocus
        >
          <X size={22} strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div className="pdp-layout">
          {/* Left Visual Column */}
          <div
            className="pdp-visual-col"
            style={{
              backgroundColor: flavour.color,
              color: flavour.onColor,
            }}
          >
            <span className="pdp-badge-sticker">{flavour.badge}</span>

            <div className={`pdp-pouch-flipper ${showBack ? 'is-back' : ''}`}>
              {frontUrl && (
                <img
                  src={frontUrl}
                  alt={`${flavour.name} front packaging`}
                  className="pdp-pouch-face pdp-front"
                />
              )}
              {backUrl && (
                <img
                  src={backUrl}
                  alt={`${flavour.name} nutrition & ingredients back`}
                  className="pdp-pouch-face pdp-back"
                />
              )}
            </div>

            <button
              type="button"
              className="pdp-flip-btn"
              onClick={() => setShowBack((b) => !b)}
            >
              <RotateCw size={16} aria-hidden="true" />
              {showBack ? 'VIEW FRONT ARTWORK' : 'FLIP FOR NUTRITION LABEL'}
            </button>
          </div>

          {/* Right Spec & Order Column */}
          <div className="pdp-info-col">
            <div className="pdp-kicker">POPPIN&apos; ROASTED INDIAN FOXNUTS</div>
            <h1 id="pdp-title" className="pdp-title disp">
              {flavour.name}
            </h1>
            <p className="pdp-tagline">{flavour.tagline}</p>
            <p className="pdp-desc">{flavour.description}</p>

            {/* Spice & Pairing Chips */}
            <div className="pdp-meta-chips">
              <div className="pdp-meta-box">
                <span className="meta-label">SPICE HEAT</span>
                <span className="meta-val">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Flame
                      key={i}
                      size={14}
                      className={i < flavour.spiceLevel ? 'flame-on' : 'flame-off'}
                      aria-hidden="true"
                    />
                  ))}
                </span>
              </div>
              <div className="pdp-meta-box">
                <span className="meta-label">BEST PAIRED WITH</span>
                <span className="meta-val">{flavour.pairing}</span>
              </div>
            </div>

            {/* Pack Size Selector */}
            <div className="pdp-pack-group">
              <span className="pdp-group-label">CHOOSE PACK SIZE</span>
              <div className="pdp-pack-options">
                {(
                  [
                    { id: 'single', label: 'Single (30g)', price: flavour.price, tag: '' },
                    { id: 'pack3', label: '3-Pack Trio', price: flavour.pack3Price, tag: 'SAVE 10%' },
                    { id: 'pack6', label: '6-Pack Box', price: flavour.pack6Price, tag: 'BEST VALUE' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`pdp-pack-btn ${packSize === opt.id ? 'active' : ''}`}
                    onClick={() => setPackSize(opt.id)}
                  >
                    {opt.tag && <span className="pack-save-tag">{opt.tag}</span>}
                    <strong>{opt.label}</strong>
                    <span>₹{opt.price}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="pdp-buy-row">
              <div className="qty-stepper lg">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} strokeWidth={2.5} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} strokeWidth={2.5} />
                </button>
              </div>

              <button
                type="button"
                className="pdp-add-btn disp"
                onClick={handleAdd}
              >
                <ShoppingBag size={18} aria-hidden="true" />
                ADD TO STASH — ₹{unitPrice * qty}
              </button>
            </div>

            {/* Verified Nutritional Specifications */}
            <div className="pdp-nutrition-box">
              <h2 className="pdp-subhead">
                <Sparkles size={15} aria-hidden="true" />
                NUTRITION SPECS ({flavour.nutrition.servingSize.toUpperCase()})
              </h2>
              <table className="pdp-nutri-table">
                <tbody>
                  <tr>
                    <th scope="row">Energy</th>
                    <td>{flavour.nutrition.energyKcal} kcal</td>
                    <th scope="row">Protein</th>
                    <td>{flavour.nutrition.proteinG} g</td>
                  </tr>
                  <tr>
                    <th scope="row">Dietary Fibre</th>
                    <td>{flavour.nutrition.fibreG} g</td>
                    <th scope="row">Total Fat</th>
                    <td>{flavour.nutrition.fatG} g</td>
                  </tr>
                  <tr>
                    <th scope="row">Carbohydrate</th>
                    <td>{flavour.nutrition.carbsG} g</td>
                    <th scope="row">Gluten</th>
                    <td>{flavour.nutrition.glutenG} g (Free)</td>
                  </tr>
                </tbody>
              </table>
              <p className="pdp-ingredients">
                <strong>Ingredients:</strong> {flavour.ingredients}
              </p>
            </div>

            {/* Switch to Other Flavours */}
            <div className="pdp-related">
              <span className="pdp-group-label">SWITCH FLAVOUR</span>
              <div className="pdp-related-row">
                {otherFlavours.map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    className="pdp-related-chip"
                    style={{
                      backgroundColor: other.color,
                      color: other.onColor,
                    }}
                    onClick={() => onSelectFlavour(other)}
                  >
                    {other.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
};
