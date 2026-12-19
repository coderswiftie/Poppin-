import { useCallback, useEffect, useRef, useState } from 'react';
import { FLAVOURS, Flavour } from './data/flavours';
import { PouchAssetPack, createPouchAssets } from './three/pouchArt';
import {
  PokeState,
  PouchStage,
  StageController,
  TiltState,
} from './three/PouchStage';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { InsideSection } from './components/InsideSection';
import { ShopSection } from './components/ShopSection';
import { BrandStorySection } from './components/BrandStorySection';
import { WhyPoppinSection } from './components/WhyPoppinSection';
import { FlavourQuizSection } from './components/FlavourQuizSection';
import { SocialProofSection } from './components/SocialProofSection';
import { FinalCtaAndFooter } from './components/FinalCtaAndFooter';
import { CartDrawer, CartItem, PackSize } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [assets, setAssets] = useState<PouchAssetPack | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visualIndex, setVisualIndex] = useState(0);
  const [visualDir, setVisualDir] = useState(1);
  const [revealTrigger, setRevealTrigger] = useState<{
    id: number;
    color: string;
  } | null>(null);
  const [autoplay, setAutoplay] = useState(() => !reducedMotion);
  const [hoveringPouch, setHoveringPouch] = useState(false);

  // Cart & PDP state
  const [cart, setCart] = useState<CartItem[]>([
    {
      key: 'peri-peri-punch:single',
      flavour: FLAVOURS[0],
      packSize: 'single',
      quantity: 1,
    },
  ]);
  const [cartOpen, setCartOpen] = useState(false);
  const [pdpFlavour, setPdpFlavour] = useState<Flavour | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Active nav tracking
  const [activeSection, setActiveSection] = useState<
    'flavors' | 'shop' | 'story' | 'quiz'
  >('flavors');
  const [isNavOnDark, setIsNavOnDark] = useState(false);

  // Refs shared with WebGL PouchStage
  const heroRef = useRef<HTMLElement | null>(null);
  const insideRef = useRef<HTMLElement | null>(null);
  const inBarRef = useRef<HTMLDivElement | null>(null);
  const shopRef = useRef<HTMLElement | null>(null);
  const cardPkRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardTiltsRef = useRef<Record<string, TiltState>>({});
  const pokeRef = useRef<PokeState | null>(null);
  const stormProgressRef = useRef(0);
  const dragStateRef = useRef<{ active: boolean; posOverride: number | null }>({
    active: false,
    posOverride: null,
  });
  const stageControllerRef = useRef<StageController | null>(null);
  const virtualIndexRef = useRef(0);
  const lastInteractionRef = useRef(performance.now());
  const revealIdRef = useRef(0);

  const activeFlavour = FLAVOURS[visualIndex] ?? FLAVOURS[0];

  // Build WebGL & 2D canvas textures once on mount
  useEffect(() => {
    let alive = true;
    createPouchAssets(FLAVOURS).then((pack) => {
      if (!alive) return;
      setAssets(pack);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Trigger entrance sweep as soon as stage controller & assets are ready
  const handleRegisterController = useCallback((ctrl: StageController) => {
    stageControllerRef.current = ctrl;
    ctrl.playEntranceSweep();
  }, []);

  // Keep --flav CSS custom property synced
  useEffect(() => {
    document.documentElement.style.setProperty('--flav', activeFlavour.color);
  }, [activeFlavour]);

  // Sync PDP with URL hash (#product/<id>)
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#product/')) {
        const id = hash.replace('#product/', '');
        const found = FLAVOURS.find((f) => f.id === id);
        setPdpFlavour(found || null);
      } else {
        setPdpFlavour(null);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const openPdp = useCallback((flavour: Flavour) => {
    setPdpFlavour(flavour);
    window.history.pushState(null, '', `#product/${flavour.id}`);
  }, []);

  const closePdp = useCallback(() => {
    setPdpFlavour(null);
    if (window.location.hash.startsWith('#product/')) {
      window.history.pushState(null, '', window.location.pathname);
    }
  }, []);

  const handleActiveVisualChange = useCallback(
    (newIndex: number, dir: number) => {
      setVisualIndex(newIndex);
      setVisualDir(dir);
      const nextFlv = FLAVOURS[newIndex];
      if (nextFlv) {
        revealIdRef.current += 1;
        setRevealTrigger({ id: revealIdRef.current, color: nextFlv.color });
      }
    },
    []
  );

  const goTo = useCallback((nextVirtualTarget: number) => {
    virtualIndexRef.current = nextVirtualTarget;
    const mod =
      ((nextVirtualTarget % FLAVOURS.length) + FLAVOURS.length) %
      FLAVOURS.length;
    setActiveIndex(mod);
    stageControllerRef.current?.goTo(nextVirtualTarget);
  }, []);

  const goToModIndex = useCallback((modIdx: number) => {
    const cur = virtualIndexRef.current;
    const n = FLAVOURS.length;
    const curMod = ((cur % n) + n) % n;
    let delta = modIdx - curMod;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    goTo(cur + delta);
  }, [goTo]);

  const handleNext = useCallback(() => {
    goTo(virtualIndexRef.current + 1);
  }, [goTo]);

  const handlePrev = useCallback(() => {
    goTo(virtualIndexRef.current - 1);
  }, [goTo]);

  const markInteraction = useCallback(() => {
    lastInteractionRef.current = performance.now();
  }, []);

  // Autoplay loop every 3500ms while hero >= 60% visible
  useEffect(() => {
    if (!autoplay || reducedMotion || cartOpen || pdpFlavour) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (dragStateRef.current.active) return;
      if (performance.now() - lastInteractionRef.current < 3200) return;

      const heroEl = heroRef.current;
      if (!heroEl) return;
      const r = heroEl.getBoundingClientRect();
      const visibleH = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (visibleH / Math.max(1, r.height) < 0.6) return;

      handleNext();
    }, 800);
    return () => window.clearInterval(id);
  }, [autoplay, reducedMotion, cartOpen, pdpFlavour, handleNext]);

  // Active nav section observer
  useEffect(() => {
    const onScroll = () => {
      const yMark = window.innerHeight * 0.35;
      const ids: Array<'flavors' | 'shop' | 'story' | 'quiz'> = [
        'flavors',
        'shop',
        'story',
        'quiz',
      ];
      let cur: 'flavors' | 'shop' | 'story' | 'quiz' = 'flavors';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= yMark) {
          cur = id;
        }
      }
      setActiveSection(cur);

      const footer = document.querySelector('.pop-footer');
      const isOverFooter = footer
        ? footer.getBoundingClientRect().top <= 60
        : false;
      const isDarkHero =
        (cur === 'flavors' || cur === 'shop') &&
        document.getElementById('inside')?.getBoundingClientRect().top! <= 60 &&
        document.getElementById('shop')?.getBoundingClientRect().top! > 60
          ? activeFlavour.isDarkBg
          : false;
      setIsNavOnDark(isOverFooter || isDarkHero);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeFlavour.isDarkBg]);

  // Toast helper
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  // Cart operations
  const handleAddToCart = useCallback(
    (flavour: Flavour, qty: number, packSize: PackSize) => {
      const key = `${flavour.id}:${packSize}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [...prev, { key, flavour, packSize, quantity: qty }];
      });
      showToast(`Added ${flavour.name} to your stash!`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="poppin-app">
      {/* Single Fixed WebGL Canvas (z-index: 2) */}
      <PouchStage
        flavours={FLAVOURS}
        assets={assets}
        activeIndex={activeIndex}
        reducedMotion={reducedMotion}
        isPdpOpen={Boolean(pdpFlavour) || cartOpen}
        heroRef={heroRef}
        insideRef={insideRef}
        inBarRef={inBarRef}
        shopRef={shopRef}
        cardPkRefs={cardPkRefs}
        cardTiltsRef={cardTiltsRef}
        pokeRef={pokeRef}
        stormProgressRef={stormProgressRef}
        dragStateRef={dragStateRef}
        onActiveVisualChange={handleActiveVisualChange}
        onRegisterController={handleRegisterController}
        onArcCursorChange={setHoveringPouch}
      />

      <Navbar
        cartCount={cartCount}
        activeSection={activeSection}
        onOpenCart={() => setCartOpen(true)}
        onNavigateSection={scrollToSection}
        isDarkThemeOverSection={isNavOnDark}
      />

      <main>
        <HeroSection
          flavours={FLAVOURS}
          assets={assets}
          activeFlavour={activeFlavour}
          activeIndex={activeIndex}
          visualIndex={visualIndex}
          visualDir={visualDir}
          revealTrigger={revealTrigger}
          autoplay={autoplay}
          onToggleAutoplay={() => setAutoplay((v) => !v)}
          onNext={handleNext}
          onPrev={handlePrev}
          onGoTo={goToModIndex}
          onUserInteraction={markInteraction}
          stageControllerRef={stageControllerRef}
          dragStateRef={dragStateRef}
          heroRef={heroRef}
          hoveringPouch={hoveringPouch}
          reducedMotion={reducedMotion}
          onShopClick={() => scrollToSection('shop')}
          onStoryClick={() => scrollToSection('story')}
        />

        <InsideSection
          insideRef={insideRef}
          inBarRef={inBarRef}
          activeFlavour={activeFlavour}
          assets={assets}
          reducedMotion={reducedMotion}
          stormProgressRef={stormProgressRef}
          onStepFlip={(deg) => stageControllerRef.current?.triggerStepFlip(deg)}
        />

        <ShopSection
          shopRef={shopRef}
          flavours={FLAVOURS}
          assets={assets}
          activeFlavourId={activeFlavour.id}
          cardPkRefs={cardPkRefs}
          cardTiltsRef={cardTiltsRef}
          pokeRef={pokeRef}
          reducedMotion={reducedMotion}
          onAddToCart={handleAddToCart}
          onSelectFlavourPdp={openPdp}
          onActivateHeroFlavour={goToModIndex}
        />

        <BrandStorySection
          reducedMotion={reducedMotion}
          onExploreQuiz={() => scrollToSection('quiz')}
        />

        <WhyPoppinSection
          activeFlavour={activeFlavour}
          reducedMotion={reducedMotion}
        />

        <FlavourQuizSection
          flavours={FLAVOURS}
          assets={assets}
          reducedMotion={reducedMotion}
          onAddToCart={handleAddToCart}
          onOpenPdp={openPdp}
          onSpotlightInHero={goToModIndex}
        />

        <SocialProofSection reducedMotion={reducedMotion} />

        <FinalCtaAndFooter
          onShopNow={() => scrollToSection('shop')}
          onNavigateSection={scrollToSection}
        />
      </main>

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        flavours={FLAVOURS}
        assets={assets}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onAddQuick={(flv) => handleAddToCart(flv, 1, 'single')}
        onClearCart={handleClearCart}
      />

      {/* Product Detail Page Dialog */}
      <ProductDetailModal
        flavour={pdpFlavour}
        allFlavours={FLAVOURS}
        assets={assets}
        onClose={closePdp}
        onSelectFlavour={openPdp}
        onAddToCart={handleAddToCart}
      />

      {/* Polite Toast Notification */}
      {toastMsg && (
        <div className="pop-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
