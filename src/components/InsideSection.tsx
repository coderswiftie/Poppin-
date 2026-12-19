import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { Flavour } from '../data/flavours';
import { PouchAssetPack } from '../three/pouchArt';

interface InsideSectionProps {
  insideRef: React.RefObject<HTMLElement | null>;
  inBarRef: React.RefObject<HTMLDivElement | null>;
  activeFlavour: Flavour;
  assets: PouchAssetPack | null;
  reducedMotion: boolean;
  stormProgressRef: React.MutableRefObject<number>;
  onStepFlip: (targetAngleDeg: number) => void;
}

const STEP_SPECS = [
  {
    num: '01',
    head: ['LIGHT &', 'CRUNCHY'],
    cap: 'Air-popped Bihar lotus seeds. Zero grease, maximum snap.',
    angle: 0,
    icon: Leaf,
  },
  {
    num: '02',
    head: ['REAL', 'NUTRITION'],
    cap: 'Source of plant protein & fibre. Naturally gluten-free.',
    angle: 180,
    icon: ShieldCheck,
  },
  {
    num: '03',
    head: ['SMALL-BATCH', 'MASALA'],
    cap: 'Roasted slow and tossed warm in bold Indian spices.',
    angle: 360,
    icon: Flame,
  },
  {
    num: '04',
    head: ['CURRENT', 'CRUSH'],
    cap: '100% popped makhana. Ready whenever the craving hits.',
    angle: 720,
    icon: Sparkles,
  },
];

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export const InsideSection: React.FC<InsideSectionProps> = ({
  insideRef,
  inBarRef,
  activeFlavour,
  assets,
  reducedMotion,
  stormProgressRef,
  onStepFlip,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [pinState, setPinState] = useState<{ visible: boolean; y: number }>({
    visible: false,
    y: 0,
  });
  const [stormQ, setStormQ] = useState(0);

  // Seeded deterministic storm pieces (20 pieces flying outward once)
  const stormSeeds = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const s1 = Math.sin(i * 12.9898 + 1.2) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 3.7) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 45.164 + 7.1) * 43758.5453;
      const r3 = s3 - Math.floor(s3);
      return {
        angle: (i / 20) * Math.PI * 2 + (r1 - 0.5) * 0.35,
        phase: i / 20 + r2 * 0.03,
        spin: (r3 > 0.5 ? 1 : -1) * (220 + r1 * 180),
        sizeFactor: 0.75 + r2 * 0.65,
        variant: i % 3 === 0 ? 1 : i % 5 === 0 ? 2 : 0, // Mostly foxnuts + ingredients
      };
    });
  }, []);

  useEffect(() => {
    let raf = 0;
    let lastStep = -1;

    const updateScroll = () => {
      raf = requestAnimationFrame(updateScroll);
      const sec = insideRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;

      // Emulate sticky positioning for #inFront (fixed at z-index 3 above WebGL canvas)
      const intersects = rect.bottom > 0 && rect.top < vh;
      let pinY = 0;
      if (rect.top > 0) pinY = rect.top;
      else if (rect.bottom < vh) pinY = rect.bottom - vh;

      setPinState((prev) =>
        prev.visible === intersects && Math.abs(prev.y - pinY) < 0.5
          ? prev
          : { visible: intersects, y: pinY }
      );

      const range = Math.max(1, rect.height - vh);
      const p = clamp(-rect.top / range);
      const nextStep = Math.min(3, Math.floor(Math.min(p, 0.759) / 0.19));
      const q = clamp((p - 0.76) / 0.24);

      stormProgressRef.current = q;
      setStormQ(q);

      if (nextStep !== lastStep) {
        lastStep = nextStep;
        setStepIndex(nextStep);
        onStepFlip(STEP_SPECS[nextStep].angle);
      }
    };

    raf = requestAnimationFrame(updateScroll);
    return () => cancelAnimationFrame(raf);
  }, [insideRef, onStepFlip, stormProgressRef]);

  const jumpToStep = (idx: number) => {
    const sec = insideRef.current;
    if (!sec) return;
    const vh = window.innerHeight;
    const range = Math.max(1, sec.offsetHeight - vh);
    const targetP = idx * 0.19 + 0.095;
    const top = sec.offsetTop + targetP * range;
    window.scrollTo({
      top,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const currentStep = STEP_SPECS[stepIndex];
  const headlineLines =
    stepIndex === 3 ? activeFlavour.shortLines : currentStep.head;
  const captionText =
    stepIndex === 3
      ? `${activeFlavour.nutrition.proteinG}g protein · ${activeFlavour.nutrition.fibreG}g fibre · ${activeFlavour.nutrition.energyKcal} kcal`
      : currentStep.cap;

  const frontOpacity = 1 - clamp(4 * stormQ);
  const darkOpacity = clamp(3.5 * stormQ) * 0.48;
  const bitSet = assets?.bitDataUrls[activeFlavour.id] || [];

  return (
    <>
      <section
        id="inside"
        ref={insideRef}
        className="inside-section"
        style={{ backgroundColor: 'var(--flav)' }}
        aria-label="What is inside POPPIN' foxnuts"
      >
        <div className="inside-pin">
          <div
            className="in-dark"
            style={{ opacity: darkOpacity }}
            aria-hidden="true"
          />

          <div className="in-frame-back">
            <div
              key={`in-num-${currentStep.num}`}
              className="in-num disp"
              aria-hidden="true"
            >
              {currentStep.num}
            </div>
            {/* Empty screen-space rectangle where the 3D pouch renders */}
            <div ref={inBarRef} id="inBar" className="in-bar-slot" />
          </div>
        </div>
      </section>

      {/* Fixed front layer above the WebGL canvas (z-index: 3) */}
      <div
        id="inFront"
        className="inside-front-layer"
        style={{
          display: pinState.visible ? 'block' : 'none',
          transform: `translateY(${pinState.y}px)`,
          color: activeFlavour.isDarkBg ? '#FFF8E9' : '#25212B',
        }}
      >
        {/* 20-piece radial foxnut & ingredient storm */}
        {!reducedMotion && stormQ > 0 && stormQ < 1 && bitSet.length > 0 && (
          <div className="storm-layer" aria-hidden="true">
            {stormSeeds.map((seed, idx) => {
              const s = clamp((stormQ - 0.45 * seed.phase) / 0.55);
              if (s <= 0 || s >= 1) return null;
              const vw = window.innerWidth;
              const vh = window.innerHeight;
              const R = 0.55 * Math.hypot(vw, vh);
              const baseSize = 0.085 * Math.min(vw, vh) * seed.sizeFactor;
              const radius = (0.06 + Math.pow(s, 1.5) * 0.95) * R;
              const x = vw / 2 + Math.cos(seed.angle) * radius;
              const y = vh / 2 + Math.sin(seed.angle) * radius * 0.8;
              const scale = 0.25 + 1.55 * s;
              const rot = seed.spin * s;
              const op =
                Math.sin(Math.PI * s) * clamp(5 * stormQ) * clamp(6 * (1 - stormQ));
              const imgSrc = bitSet[seed.variant % bitSet.length];

              return (
                <img
                  key={idx}
                  src={imgSrc}
                  alt=""
                  className="storm-piece"
                  style={{
                    width: `${baseSize}px`,
                    height: `${baseSize}px`,
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: op,
                    transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`,
                  }}
                />
              );
            })}
          </div>
        )}

        <div
          className="in-frame-front"
          style={{ opacity: frontOpacity }}
        >
          <div className="in-head-wrap">
            <span className="in-eyebrow">INSIDE THE CRUNCH · STEP {currentStep.num}</span>
            <h2
              key={`in-head-${stepIndex}-${activeFlavour.id}`}
              className="in-head disp"
            >
              {headlineLines.map((line, i) => (
                <span key={i} className="in-head-line">
                  {line}
                </span>
              ))}
            </h2>
          </div>

          <div className="in-right-col">
            <div className="in-icons" role="tablist" aria-label="Crunch story steps">
              {STEP_SPECS.map((sp, i) => {
                const Icon = sp.icon;
                const active = i === stepIndex;
                return (
                  <button
                    key={sp.num}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Step ${sp.num}: ${sp.head.join(' ')}`}
                    className={`in-icon-btn ${active ? 'active' : ''}`}
                    onClick={() => jumpToStep(i)}
                  >
                    <Icon size={22} strokeWidth={2.3} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <p key={`in-cap-${stepIndex}-${activeFlavour.id}`} className="in-cap">
              {captionText}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
