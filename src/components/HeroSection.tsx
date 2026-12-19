import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import { Flavour } from '../data/flavours';
import { PouchAssetPack } from '../three/pouchArt';
import { StageController } from '../three/PouchStage';

interface HeroSectionProps {
  flavours: Flavour[];
  assets: PouchAssetPack | null;
  activeFlavour: Flavour;
  activeIndex: number;
  visualIndex: number;
  visualDir: number;
  revealTrigger: { id: number; color: string } | null;
  autoplay: boolean;
  onToggleAutoplay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onGoTo: (targetIdx: number) => void;
  onUserInteraction: () => void;
  stageControllerRef: React.MutableRefObject<StageController | null>;
  dragStateRef: React.MutableRefObject<{
    active: boolean;
    posOverride: number | null;
  }>;
  heroRef: React.RefObject<HTMLElement | null>;
  hoveringPouch: boolean;
  reducedMotion: boolean;
  onShopClick: () => void;
  onStoryClick: () => void;
}

const FLOATING_BITS_CONFIG = [
  { x: 0.1, y: 0.22, size: 108, rot: -18, variant: 0, hideOnMobile: false },
  { x: 0.87, y: 0.2, size: 94, rot: 22, variant: 2, hideOnMobile: false },
  { x: 0.08, y: 0.72, size: 86, rot: 14, variant: 1, hideOnMobile: true },
  { x: 0.71, y: 0.16, size: 78, rot: -12, variant: 0, hideOnMobile: true },
  { x: 0.22, y: 0.84, size: 76, rot: 28, variant: 2, hideOnMobile: true },
  { x: 0.88, y: 0.68, size: 84, rot: -20, variant: 1, hideOnMobile: false },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  flavours,
  assets,
  activeFlavour,
  visualIndex,
  visualDir,
  revealTrigger,
  autoplay,
  onToggleAutoplay,
  onNext,
  onPrev,
  onGoTo,
  onUserInteraction,
  stageControllerRef,
  dragStateRef,
  heroRef,
  hoveringPouch,
  reducedMotion,
  onShopClick,
  onStoryClick,
}) => {
  const revealRef = useRef<HTMLDivElement | null>(null);
  const currentPosRef = useRef<number>(1);
  const [isDragging, setIsDragging] = useState(false);

  // Feathered radial circle reveal growing from behind center pouch
  useEffect(() => {
    const el = revealRef.current;
    const heroEl = heroRef.current;
    if (!el || !heroEl || !revealTrigger) return;

    if (reducedMotion) {
      el.style.removeProperty('mask-image');
      el.style.removeProperty('-webkit-mask-image');
      el.style.opacity = '0';
      return;
    }

    const r = heroEl.getBoundingClientRect();
    const isPhone = window.innerWidth < 820;
    const cx = r.width / 2;
    const cy = isPhone ? r.height * 0.42 : r.height * 0.43;
    const farthest = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(r.width - cx, cy),
      Math.hypot(cx, r.height - cy),
      Math.hypot(r.width - cx, r.height - cy)
    );
    const maxR = farthest * 1.45;

    el.style.backgroundColor = revealTrigger.color;
    el.style.opacity = '1';

    let raf = 0;
    const start = performance.now();
    const dur = 440;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      // ease out glide
      const eased = 1 - Math.pow(1 - t, 3);
      const rad = maxR * eased;
      const feather = Math.max(60, 0.35 * rad);
      const inner = Math.max(0, rad - feather);
      const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${inner}px, transparent ${rad}px)`;
      el.style.maskImage = mask;
      el.style.webkitMaskImage = mask;

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        el.style.opacity = '0';
        el.style.removeProperty('mask-image');
        el.style.removeProperty('-webkit-mask-image');
      }
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [revealTrigger, heroRef, reducedMotion]);

  // Keyboard arrows when hero is in view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const heroEl = heroRef.current;
      if (!heroEl) return;
      const r = heroEl.getBoundingClientRect();
      if (r.bottom < window.innerHeight * 0.45) return;

      onUserInteraction();
      if (e.key === 'ArrowRight') onNext();
      else onPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [heroRef, onNext, onPrev, onUserInteraction]);

  // Pointer drag / swipe / raycast click on .arc
  const pointerState = useRef<{
    active: boolean;
    dragging: boolean;
    startX: number;
    lastX: number;
    lastTime: number;
    pos0: number;
    vel: number;
    pointerId: number;
  } | null>(null);

  // Sync currentPosRef whenever visualIndex updates smoothly
  useEffect(() => {
    currentPosRef.current = visualIndex;
  }, [visualIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    onUserInteraction();
    pointerState.current = {
      active: true,
      dragging: false,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      pos0: currentPosRef.current,
      vel: 0,
      pointerId: e.pointerId,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ps = pointerState.current;
    if (!ps || !ps.active) return;

    const dxTotal = e.clientX - ps.startX;
    const heroH = heroRef.current?.clientHeight || window.innerHeight;
    const isPhone = window.innerWidth < 820;
    const u = isPhone
      ? Math.min(window.innerWidth / 560, heroH / 980)
      : Math.min(window.innerWidth / 1440, heroH / 900);
    const slotPx = Math.max(120, 270 * u * (isPhone ? 0.96 : 1));

    if (!ps.dragging && Math.abs(dxTotal) > 6) {
      ps.dragging = true;
      setIsDragging(true);
      document.body.classList.add('dragging');
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (ps.dragging) {
      onUserInteraction();
      const now = performance.now();
      const dt = Math.max(1, now - ps.lastTime);
      const dSlot = -(e.clientX - ps.lastX) / slotPx;
      const instVel = dSlot / dt;
      ps.vel = ps.vel * 0.6 + instVel * 0.4;
      ps.lastX = e.clientX;
      ps.lastTime = now;

      const nextPos = ps.pos0 - dxTotal / slotPx;
      currentPosRef.current = nextPos;
      dragStateRef.current = { active: true, posOverride: nextPos };
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, isCancel = false) => {
    const ps = pointerState.current;
    if (!ps || !ps.active) return;
    pointerState.current = null;
    document.body.classList.remove('dragging');
    setIsDragging(false);

    if (ps.dragging) {
      const curPos = currentPosRef.current;
      dragStateRef.current = { active: false, posOverride: null };
      stageControllerRef.current?.setPosInstant(curPos);

      const carry = Math.max(-2, Math.min(2, ps.vel * 220));
      const snapTarget =
        isCancel && Math.abs(curPos - Math.round(curPos)) < 0.02
          ? Math.round(curPos)
          : Math.round(curPos + carry);

      currentPosRef.current = snapTarget;
      onGoTo(snapTarget);
    } else if (!isCancel) {
      // Tap / click -> raycast against 3D pouches
      const offset = stageControllerRef.current?.raycastAtClientPoint(
        e.clientX,
        e.clientY
      );
      if (offset !== null && offset !== undefined && offset !== 0) {
        onGoTo(currentPosRef.current + offset);
      }
    }
  };

  const displayedFlavour = flavours[visualIndex] ?? activeFlavour;
  const displayNumber = String(displayedFlavour.index + 1).padStart(2, '0');
  const bitSet = assets?.bitDataUrls[displayedFlavour.id] || [];

  return (
    <section
      id="flavors"
      ref={heroRef}
      className="hero-section"
      data-dark-flav={displayedFlavour.isDarkBg ? 'true' : 'false'}
      style={{
        backgroundColor: 'var(--flav)',
        color: displayedFlavour.onColor,
      }}
      aria-label="POPPIN' Flavour Carousel Hero"
    >
      {/* Feathered circular colour reveal layer */}
      <div ref={revealRef} className="hero-reveal" aria-hidden="true" />

      {/* Concentric pop-art rings */}
      <div className="hero-rings" aria-hidden="true" />

      {/* Subtle pop-art doodles & star stickers */}
      <div className="hero-doodles" aria-hidden="true">
        <svg className="doodle-star d1" viewBox="0 0 80 80">
          <path
            d="M40 4L48 28L74 26L54 44L64 70L40 55L16 70L26 44L6 26L32 28Z"
            fill="#FFE66D"
            stroke="#25212B"
            strokeWidth="4"
          />
        </svg>
        <svg className="doodle-squiggle d2" viewBox="0 0 140 50">
          <path
            d="M6 25 Q 24 4, 42 25 T 78 25 T 114 25 T 134 25"
            fill="none"
            stroke="#25212B"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
        <div className="hero-sticker s1">
          <Sparkles size={14} aria-hidden="true" />
          <span>POPPED, NOT FRIED</span>
        </div>
        <div className="hero-sticker s2">
          <span>100% INDIAN MAKHANA</span>
        </div>
      </div>

      {/* Floating foxnut & ingredient sprites */}
      <div className="hero-bits" aria-hidden="true">
        {FLOATING_BITS_CONFIG.map((cfg, idx) => {
          const src = bitSet[cfg.variant % Math.max(1, bitSet.length)];
          if (!src) return null;
          return (
            <img
              key={`${displayedFlavour.id}-bit-${idx}`}
              src={src}
              alt=""
              className={`hero-bit ${cfg.hideOnMobile ? 'hide-mobile' : ''}`}
              style={
                {
                  left: `${cfg.x * 100}%`,
                  top: `${cfg.y * 100}%`,
                  width: `calc(${cfg.size} * var(--u))`,
                  height: `calc(${cfg.size} * var(--u))`,
                  '--bit-rot': `${cfg.rot}deg`,
                  '--bit-dur': `${7 + idx * 0.9}s`,
                  '--bit-delay': `${idx * 90}ms`,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>

      {/* Interactive 3D Arc Swipe & Raycast Hit Area */}
      <div
        className={`hero-arc-hit ${isDragging ? 'is-dragging' : ''} ${
          hoveringPouch ? 'is-hovering-pouch' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        role="region"
        aria-label="Interactive 3D foxnut packet carousel. Drag sideways or use arrow keys to explore flavours."
      />

      {/* Giant Background Counter (z-index: 1, sits behind 3D packets) */}
      <div
        key={`count-${displayNumber}`}
        className="hero-counter disp"
        aria-hidden="true"
      >
        {displayNumber}
      </div>

      {/* Editorial Foreground UI (z-index: 60, sits above WebGL canvas) */}
      <div className="hero-ui">
        <div className="hero-top-tag">
          <span className="pill-tag">
            <span className="dot" style={{ background: displayedFlavour.accent }} />
            NOW POPPING · {displayedFlavour.badge}
          </span>
        </div>

        <div className="hero-bottom-grid">
          <div className="hero-headline-col">
            <h1 className="hero-main-headline disp">
              YOUR NEW
              <br />
              FAVOURITE
              <br />
              CRUNCH.
            </h1>
            <p className="hero-subcopy">
              Big crunch. Little guilt. Zero boring snacks.
            </p>
            <div className="hero-ctas">
              <button
                type="button"
                className="btn-pop-primary"
                onClick={onShopClick}
              >
                SHOP THE CRUNCH
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn-pop-secondary"
                onClick={onStoryClick}
              >
                MEET POPPIN&apos;
              </button>
            </div>
          </div>

          <div className="hero-flavour-col">
            <div className="hero-controls-row">
              <button
                type="button"
                id="play"
                className="hero-next-btn"
                onClick={() => {
                  onUserInteraction();
                  onNext();
                }}
                aria-label="Next flavour"
              >
                <ArrowRight size={20} strokeWidth={2.4} aria-hidden="true" />
              </button>

              <button
                type="button"
                id="auto"
                className="hero-auto-btn"
                onClick={onToggleAutoplay}
                aria-label={autoplay ? 'Pause flavour autoplay' : 'Play flavour autoplay'}
              >
                <span className="auto-ring">
                  {autoplay ? (
                    <Pause size={11} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Play size={11} fill="currentColor" aria-hidden="true" />
                  )}
                </span>
                <span>{autoplay ? 'PAUSE' : 'AUTOPLAY'}</span>
              </button>
            </div>

            {/* Letter-rise Flavour Title */}
            <h2
              id="title"
              key={`flav-title-${displayedFlavour.id}`}
              className="hero-flavour-title disp"
              aria-live="polite"
              data-dir={visualDir >= 0 ? 'next' : 'prev'}
            >
              {displayedFlavour.name.split(' ').map((word, wIdx) => (
                <span key={wIdx} className="word-wrap">
                  {word.split('').map((ch, cIdx) => (
                    <span
                      key={cIdx}
                      className="char-rise"
                      style={{
                        animationDelay: `${110 + (wIdx * 5 + cIdx) * 20}ms`,
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </h2>
            <p className="hero-flavour-tagline">{displayedFlavour.tagline}</p>

            {/* Quick Flavour Dots */}
            <div className="hero-dots" role="tablist" aria-label="Choose hero flavour">
              {flavours.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={i === visualIndex}
                  aria-label={`Select ${f.name}`}
                  className={`hero-dot ${i === visualIndex ? 'active' : ''}`}
                  style={{ '--dot-c': f.color } as React.CSSProperties}
                  onClick={() => {
                    onUserInteraction();
                    onGoTo(i);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
