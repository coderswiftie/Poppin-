import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Flame, Plus } from 'lucide-react';
import { Flavour } from '../data/flavours';
import { PouchAssetPack } from '../three/pouchArt';
import { PokeState, TiltState } from '../three/PouchStage';
import { flyImageToCart } from '../utils/flyToCart';

interface ShopSectionProps {
  shopRef: React.RefObject<HTMLElement | null>;
  flavours: Flavour[];
  assets: PouchAssetPack | null;
  activeFlavourId: string;
  cardPkRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  cardTiltsRef: React.MutableRefObject<Record<string, TiltState>>;
  pokeRef: React.MutableRefObject<PokeState | null>;
  reducedMotion: boolean;
  onAddToCart: (flavour: Flavour, qty: number, packSize: 'single' | 'pack3' | 'pack6') => void;
  onSelectFlavourPdp: (flavour: Flavour) => void;
  onActivateHeroFlavour: (index: number) => void;
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  shopRef,
  flavours,
  assets,
  activeFlavourId,
  cardPkRefs,
  cardTiltsRef,
  pokeRef,
  reducedMotion,
  onAddToCart,
  onSelectFlavourPdp,
  onActivateHeroFlavour,
}) => {
  const [pokedId, setPokedId] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const handleCardMove = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cardTiltsRef.current[id] = { x, y };
    e.currentTarget.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
  };

  const handleCardLeave = (e: React.PointerEvent<HTMLElement>, id: string) => {
    cardTiltsRef.current[id] = { x: 0, y: 0 };
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  const triggerPoke = (flavour: Flavour) => {
    if (flavour.id === activeFlavourId) {
      pokeRef.current = { startTime: performance.now(), flavourId: flavour.id };
    } else {
      setPokedId(flavour.id);
      setTimeout(() => setPokedId((prev) => (prev === flavour.id ? null : prev)), 500);
    }
  };

  const handleAdd = (
    e: React.MouseEvent<HTMLButtonElement>,
    flavour: Flavour
  ) => {
    e.stopPropagation();
    const pkEl = cardPkRefs.current[flavour.id];
    const imgUrl = assets?.frontDataUrls[flavour.id] || '';
    flyImageToCart(pkEl, imgUrl, reducedMotion, () => {
      onAddToCart(flavour, 1, 'single');
    });
  };

  return (
    <section
      id="shop"
      ref={shopRef}
      className="shop-section"
      aria-labelledby="shop-heading"
    >
      <div className="container-editorial">
        <div className="shop-header-row">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 0.8, 0.24, 1] }}
          >
            <span className="section-sticker bg-yellow">6 BOLD FLAVOURS · ₹139–₹159</span>
            <h2 id="shop-heading" className="shop-heading disp">
              PICK YOUR
              <br />
              CRUNCH.
            </h2>
          </motion.div>

          <motion.div
            className="shop-caption-box"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 0.8, 0.24, 1] }}
          >
            <p className="shop-caption">
              Same cloud-light popped Bihar foxnuts. Six unapologetic Indian
              spice &amp; cheese personalities. Click any packet to poke, flip,
              or drop straight in your bag.
            </p>
          </motion.div>
        </div>

        <div ref={stripRef} className="shop-grid">
          {flavours.map((flavour, idx) => {
            const isLive = flavour.id === activeFlavourId;
            const frontImg = assets?.frontDataUrls[flavour.id];

            return (
              <motion.article
                key={flavour.id}
                className={`flavour-card ${isLive ? 'live' : ''} ${
                  pokedId === flavour.id ? 'is-poked' : ''
                }`}
                style={
                  {
                    backgroundColor: flavour.color,
                    color: flavour.onColor,
                    '--card-accent': flavour.accent,
                  } as React.CSSProperties
                }
                initial={reducedMotion ? false : { opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.55,
                  delay: reducedMotion ? 0 : idx * 0.06,
                  ease: [0.22, 0.8, 0.24, 1],
                }}
                onPointerMove={(e) => handleCardMove(e, flavour.id)}
                onPointerLeave={(e) => handleCardLeave(e, flavour.id)}
              >
                <div className="card-top-bar">
                  <span className="card-badge">{flavour.badge}</span>
                  <span className="card-spice" title={`Spice level ${flavour.spiceLevel} of 5`}>
                    {Array.from({ length: 5 }, (_, s) => (
                      <Flame
                        key={s}
                        size={12}
                        className={s < flavour.spiceLevel ? 'flame-on' : 'flame-off'}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </div>

                <h3 className="card-title disp">
                  {flavour.shortLines[0]}
                  <br />
                  {flavour.shortLines[1]}
                </h3>

                {/* Packet Landing Stage */}
                <button
                  type="button"
                  className="card-pouch-stage"
                  onClick={() => {
                    triggerPoke(flavour);
                    onActivateHeroFlavour(flavour.index);
                  }}
                  aria-label={`Spotlight ${flavour.name} packet`}
                >
                  <div
                    ref={(el) => {
                      cardPkRefs.current[flavour.id] = el;
                    }}
                    className="pk"
                  >
                    {frontImg && (
                      <img
                        src={frontImg}
                        alt={`${flavour.name} POPPIN' foxnuts pouch`}
                        className="pk-img"
                        loading="lazy"
                      />
                    )}
                  </div>
                </button>

                <p className="card-desc">{flavour.tagline}</p>

                <div className="card-footer">
                  <div className="card-price-col">
                    <span className="card-price disp">₹{flavour.price}</span>
                    <span className="card-wt">{flavour.weightG}g pack</span>
                  </div>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="card-detail-btn"
                      onClick={() => onSelectFlavourPdp(flavour)}
                      aria-label={`View details for ${flavour.name}`}
                    >
                      Details
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      className="card-add-btn"
                      onClick={(e) => handleAdd(e, flavour)}
                      aria-label={`Add a bag of ${flavour.name} to the cart`}
                    >
                      <Plus size={19} strokeWidth={2.7} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
