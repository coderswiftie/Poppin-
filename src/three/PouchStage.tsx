import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Flavour } from '../data/flavours';
import { POUCH_ASPECT, PouchAssetPack } from './pouchArt';

export interface TiltState {
  x: number;
  y: number;
}

export interface PokeState {
  startTime: number;
  flavourId: string;
}

export interface StageController {
  goTo: (targetIdx: number, instant?: boolean) => void;
  setPosInstant: (pos: number) => void;
  triggerStepFlip: (targetAngleDeg: number) => void;
  playEntranceSweep: () => void;
  raycastAtClientPoint: (clientX: number, clientY: number) => number | null;
}

interface PouchStageProps {
  flavours: Flavour[];
  assets: PouchAssetPack | null;
  activeIndex: number;
  reducedMotion: boolean;
  isPdpOpen: boolean;
  heroRef: React.RefObject<HTMLElement | null>;
  insideRef: React.RefObject<HTMLElement | null>;
  inBarRef: React.RefObject<HTMLDivElement | null>;
  shopRef: React.RefObject<HTMLElement | null>;
  cardPkRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  cardTiltsRef: React.MutableRefObject<Record<string, TiltState>>;
  pokeRef: React.MutableRefObject<PokeState | null>;
  stormProgressRef: React.MutableRefObject<number>;
  dragStateRef: React.MutableRefObject<{
    active: boolean;
    posOverride: number | null;
  }>;
  onActiveVisualChange: (newIndex: number, dir: number) => void;
  onRegisterController: (ctrl: StageController) => void;
  onArcCursorChange: (hoveringPouch: boolean) => void;
}

interface PouchState {
  x: number;
  y: number;
  h: number;
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  sx: number;
  sy: number;
  shadow: number;
}

// Solve cubic-bezier(x1, y1, x2, y2) for t in [0, 1]
function cubicBezier(x1: number, y1: number, x2: number, y2: number, t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-5) break;
    u -= x / dx;
  }
  u = Math.max(0, Math.min(1, u));
  return ((ay * u + by) * u + cy) * u;
}

function easeGlide(t: number): number {
  return cubicBezier(0.25, 0.75, 0.2, 1, t);
}

function easeEntrance(t: number): number {
  return cubicBezier(0.16, 1, 0.3, 1, t);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2;
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpState(a: PouchState, b: PouchState, t: number): PouchState {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    h: lerp(a.h, b.h, t),
    rz: lerp(a.rz, b.rz, t),
    ry: lerp(a.ry, b.ry, t),
    rx: lerp(a.rx, b.rx, t),
    z: lerp(a.z, b.z, t),
    op: lerp(a.op, b.op, t),
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    shadow: lerp(a.shadow, b.shadow, t),
  };
}

// Build shared pillowed + crimped snack pouch geometry pair
function buildPouchGeometries() {
  const segX = 32;
  const segY = 64;
  const CR = 0.066;

  const frontGeo = new THREE.PlaneGeometry(1, POUCH_ASPECT, segX, segY);
  const backGeo = new THREE.PlaneGeometry(1, POUCH_ASPECT, segX, segY);

  const computeDepth = (u: number, v: number) => {
    const ex = Math.abs(2 * u - 1);
    const ev = Math.min(v, 1 - v);
    if (ev < CR) {
      return 0.006 + 0.006 * Math.abs(Math.sin(u * Math.PI * 36));
    }
    const across = Math.pow(Math.max(0, 1 - Math.pow(ex, 2.35)), 0.58);
    const along = Math.pow(clamp((ev - CR) / 0.13), 0.65);
    const crinkle = 0.0045 * Math.sin(21 * u + 29 * v) * across;
    return 0.014 + 0.155 * across * along + crinkle;
  };

  // Displace front (+z)
  const fPos = frontGeo.attributes.position;
  const fUv = frontGeo.attributes.uv;
  for (let i = 0; i < fPos.count; i++) {
    const u = fUv.getX(i);
    const v = fUv.getY(i);
    fPos.setZ(i, computeDepth(u, v));
  }
  frontGeo.computeVertexNormals();

  // Displace back (-z), mirror UVs horizontally and reverse triangle winding
  const bPos = backGeo.attributes.position;
  const bUv = backGeo.attributes.uv;
  for (let i = 0; i < bPos.count; i++) {
    const u = bUv.getX(i);
    const v = bUv.getY(i);
    bPos.setZ(i, -computeDepth(u, v));
    bUv.setX(i, 1 - u);
  }
  const idx = backGeo.index!;
  const arr = idx.array as Uint16Array | Uint32Array;
  for (let i = 0; i < arr.length; i += 3) {
    const tmp = arr[i + 1];
    arr[i + 1] = arr[i + 2];
    arr[i + 2] = tmp;
  }
  idx.needsUpdate = true;
  backGeo.computeVertexNormals();

  return { frontGeo, backGeo };
}

function buildShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 192, 16, 128, 192, 124);
  grad.addColorStop(0, 'rgba(37, 33, 43, 0.56)');
  grad.addColorStop(0.45, 'rgba(37, 33, 43, 0.28)');
  grad.addColorStop(1, 'rgba(37, 33, 43, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ARC_SLOTS = [
  { dx: 0, dy: 0, h: 410, rz: 0, ry: 0 },
  { dx: 270, dy: 24, h: 318, rz: 5, ry: 17 },
  { dx: 495, dy: 48, h: 296, rz: 9, ry: 27 },
  { dx: 715, dy: 86, h: 278, rz: 13, ry: 35 },
  { dx: 925, dy: 126, h: 260, rz: 16, ry: 42 },
];

function evalArcSlot(
  k: number,
  cx: number,
  cy: number,
  u: number,
  xSpread: number
): PouchState {
  const ak = Math.min(4, Math.abs(k));
  const i0 = Math.min(3, Math.floor(ak));
  const frac = ak - i0;
  const s0 = ARC_SLOTS[i0];
  const s1 = ARC_SLOTS[i0 + 1];
  const sign = k >= 0 ? 1 : -1;

  const dx = lerp(s0.dx, s1.dx, frac) * sign * u * xSpread;
  const dy = lerp(s0.dy, s1.dy, frac) * u;
  const h = lerp(s0.h, s1.h, frac) * u;
  const rz = lerp(s0.rz, s1.rz, frac) * sign;
  const ry = lerp(s0.ry, s1.ry, frac) * sign;
  const z = -ak * 36 * u;
  const op = ak <= 3.25 ? 1 : clamp(1 - (ak - 3.25) / 0.65);

  return {
    x: cx + dx,
    y: cy + dy,
    h,
    rz,
    ry,
    rx: 0,
    z,
    op,
    sx: 1,
    sy: 1,
    shadow: 0.9,
  };
}

interface PouchMeshBundle {
  group: THREE.Group;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  hitMesh: THREE.Mesh;
  slotOffset: number;
  flavourId: string;
}

export const PouchStage: React.FC<PouchStageProps> = ({
  flavours,
  assets,
  activeIndex,
  reducedMotion,
  isPdpOpen,
  heroRef,
  insideRef,
  inBarRef,
  shopRef,
  cardPkRefs,
  cardTiltsRef,
  pokeRef,
  stormProgressRef,
  dragStateRef,
  onActiveVisualChange,
  onRegisterController,
  onArcCursorChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    flavours,
    assets,
    activeIndex,
    reducedMotion,
    isPdpOpen,
    onActiveVisualChange,
    onArcCursorChange,
  });
  propsRef.current = {
    flavours,
    assets,
    activeIndex,
    reducedMotion,
    isPdpOpen,
    onActiveVisualChange,
    onArcCursorChange,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !assets) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const ambient = new THREE.AmbientLight(0xffffff, 0.62);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(-0.6, 0.9, 1.4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfff8e9, 0.35);
    fillLight.position.set(0.8, -0.5, 1.0);
    scene.add(fillLight);

    const camera = new THREE.PerspectiveCamera(35, 1, 10, 8000);
    const { frontGeo, backGeo } = buildPouchGeometries();
    const shadowGeo = new THREE.PlaneGeometry(1.25, 1.04 * POUCH_ASPECT);
    const shadowTex = buildShadowTexture();
    const hitGeo = new THREE.PlaneGeometry(1.06, POUCH_ASPECT * 1.04);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const createBundle = (): PouchMeshBundle => {
      const group = new THREE.Group();
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: assets.frontTextures[flavours[0].id],
        transparent: true,
        alphaTest: 0.4,
        roughness: 0.38,
        metalness: 0.03,
        clearcoat: 0.54,
        clearcoatRoughness: 0.26,
        envMapIntensity: 0.48,
      });
      const backMat = new THREE.MeshPhysicalMaterial({
        map: assets.backTextures[flavours[0].id],
        transparent: true,
        alphaTest: 0.4,
        roughness: 0.42,
        metalness: 0.02,
        clearcoat: 0.45,
        clearcoatRoughness: 0.32,
        envMapIntensity: 0.42,
      });

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      const backMesh = new THREE.Mesh(backGeo, backMat);
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      group.add(frontMesh, backMesh, hitMesh);

      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      });
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.renderOrder = -1;

      scene.add(shadowMesh);
      scene.add(group);

      return {
        group,
        frontMat,
        backMat,
        shadowMesh,
        shadowMat,
        hitMesh,
        slotOffset: 0,
        flavourId: flavours[0].id,
      };
    };

    // 11 pool pouches + 1 dedicated traveller pouch
    const pool: PouchMeshBundle[] = Array.from({ length: 11 }, createBundle);
    const traveller: PouchMeshBundle = createBundle();

    // Animation state
    let pos = activeIndex;
    let target = activeIndex;
    let slideTween: {
      from: number;
      to: number;
      start: number;
      dur: number;
      dir: number;
      visualTriggered: boolean;
      isEntrance?: boolean;
    } | null = null;

    let flipAngle = 0;
    let flipTween: {
      from: number;
      to: number;
      start: number;
      dur: number;
    } | null = null;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let camD = 1500;

    const handleResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = vw < 820 ? Math.min(window.devicePixelRatio, 1.75) : Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(vw, vh, false);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      const k = Math.min(vw / 1440, vh / 900);
      camD = Math.max(1000, Math.min(2200, 1500 * k));
      camera.position.set(0, 0, camD);
      camera.aspect = vw / vh;
      camera.fov = (2 * Math.atan(vh / 2 / camD) * 180) / Math.PI;
      camera.far = camD * 4;
      camera.updateProjectionMatrix();
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const applyBundleTexture = (bundle: PouchMeshBundle, flavour: Flavour) => {
      if (bundle.flavourId === flavour.id) return;
      bundle.flavourId = flavour.id;
      bundle.frontMat.map = assets.frontTextures[flavour.id];
      bundle.backMat.map = assets.backTextures[flavour.id];
      bundle.frontMat.needsUpdate = true;
      bundle.backMat.needsUpdate = true;
    };

    const placeBundle = (bundle: PouchMeshBundle, st: PouchState) => {
      if (st.op <= 0.01 || propsRef.current.isPdpOpen) {
        bundle.group.visible = false;
        bundle.shadowMesh.visible = false;
        return;
      }
      bundle.group.visible = true;
      bundle.shadowMesh.visible = st.shadow > 0.01;

      const scaleBase = st.h / POUCH_ASPECT;
      bundle.group.position.set(st.x - vw / 2, vh / 2 - st.y, st.z);
      bundle.group.scale.set(scaleBase * st.sx, scaleBase * st.sy, scaleBase);
      bundle.group.rotation.order = 'ZYX';
      bundle.group.rotation.set(
        (st.rx * Math.PI) / 180,
        (st.ry * Math.PI) / 180,
        (-st.rz * Math.PI) / 180
      );

      bundle.frontMat.opacity = st.op;
      bundle.backMat.opacity = st.op;

      const cosRy = Math.max(0.3, Math.abs(Math.cos((st.ry * Math.PI) / 180)));
      bundle.shadowMesh.position.set(
        st.x - vw / 2,
        vh / 2 - (st.y + st.h * 0.055),
        st.z - st.h * 0.3
      );
      bundle.shadowMesh.scale.set(scaleBase * cosRy, scaleBase, 1);
      bundle.shadowMesh.rotation.set(0, 0, (-st.rz * Math.PI) / 180);
      bundle.shadowMat.opacity = 0.5 * st.op * st.shadow;
    };

    const modIdx = (j: number) => {
      const n = propsRef.current.flavours.length;
      return ((j % n) + n) % n;
    };

    const controller: StageController = {
      goTo(nextTarget: number, instant = false) {
        const dir = nextTarget >= target ? 1 : -1;
        target = nextTarget;
        if (instant || propsRef.current.reducedMotion) {
          slideTween = null;
          pos = target;
          propsRef.current.onActiveVisualChange(modIdx(target), dir);
          return;
        }
        const slots = Math.max(1, Math.abs(target - pos));
        const dur = Math.max(380, 650 + Math.max(0, slots - 1) * 160);
        slideTween = {
          from: pos,
          to: target,
          start: performance.now(),
          dur,
          dir,
          visualTriggered: false,
        };
      },
      setPosInstant(nextPos: number) {
        pos = nextPos;
      },
      triggerStepFlip(targetAngleDeg: number) {
        if (propsRef.current.reducedMotion) {
          flipTween = null;
          flipAngle = targetAngleDeg;
          return;
        }
        const halfTurns = clamp(Math.abs(targetAngleDeg - flipAngle) / 180, 0.4, 2);
        flipTween = {
          from: flipAngle,
          to: targetAngleDeg,
          start: performance.now(),
          dur: 720 * halfTurns,
        };
      },
      playEntranceSweep() {
        if (propsRef.current.reducedMotion) {
          pos = target;
          slideTween = null;
          return;
        }
        pos = target - 3.6;
        slideTween = {
          from: pos,
          to: target,
          start: performance.now(),
          dur: 1650,
          dir: 1,
          visualTriggered: true,
          isEntrance: true,
        };
      },
      raycastAtClientPoint(clientX: number, clientY: number): number | null {
        const raycaster = new THREE.Raycaster();
        const ndc = new THREE.Vector2(
          (clientX / vw) * 2 - 1,
          -(clientY / vh) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const candidates: THREE.Object3D[] = [];
        for (const b of pool) {
          if (b.group.visible) candidates.push(b.hitMesh);
        }
        if (traveller.group.visible) candidates.push(traveller.hitMesh);
        const hits = raycaster.intersectObjects(candidates, false);
        if (!hits.length) return null;
        const hitObj = hits[0].object;
        if (hitObj === traveller.hitMesh) return 0;
        const found = pool.find((b) => b.hitMesh === hitObj);
        return found ? found.slotOffset : null;
      },
    };
    onRegisterController(controller);

    const onPointerMove = (e: PointerEvent) => {
      const heroEl = heroRef.current;
      if (!heroEl) return;
      const r = heroEl.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= vh || propsRef.current.isPdpOpen) {
        propsRef.current.onArcCursorChange(false);
        return;
      }
      const hit = controller.raycastAtClientPoint(e.clientX, e.clientY);
      propsRef.current.onArcCursorChange(hit !== null);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      const { flavours: flvs, reducedMotion: rm } = propsRef.current;

      // Update slide tween
      if (dragStateRef.current.active && dragStateRef.current.posOverride !== null) {
        pos = dragStateRef.current.posOverride;
        slideTween = null;
      } else if (slideTween) {
        const t = clamp((now - slideTween.start) / slideTween.dur);
        const eased = slideTween.isEntrance ? easeEntrance(t) : easeGlide(t);
        pos = lerp(slideTween.from, slideTween.to, eased);

        if (!slideTween.visualTriggered && t >= 0.12) {
          slideTween.visualTriggered = true;
          propsRef.current.onActiveVisualChange(modIdx(slideTween.to), slideTween.dir);
        }
        if (t >= 1) {
          pos = slideTween.to;
          slideTween = null;
        }
      }

      // Update flip tween
      if (flipTween) {
        const t = clamp((now - flipTween.start) / flipTween.dur);
        flipAngle = lerp(flipTween.from, flipTween.to, easeInOutSine(t));
        if (t >= 1) {
          flipAngle = flipTween.to;
          flipTween = null;
        }
      }

      const heroEl = heroRef.current;
      const insideEl = insideRef.current;
      const inBarEl = inBarRef.current;
      const shopEl = shopRef.current;

      const heroRect = heroEl?.getBoundingClientRect();
      const insideRect = insideEl?.getBoundingClientRect();
      const inBarRect = inBarEl?.getBoundingClientRect();
      const shopRect = shopEl?.getBoundingClientRect();

      const heroH = heroRect ? Math.max(300, heroRect.height) : vh;
      const heroTop = heroRect ? heroRect.top : 0;
      const isPhone = vw < 820;

      // Hero scaling unit u
      const u = isPhone
        ? Math.min(vw / 560, heroH / 980)
        : Math.min(vw / 1440, heroH / 900);
      const xSpread = isPhone ? 0.96 : 1;
      const cx = vw / 2;
      const cy = isPhone ? heroTop + heroH * 0.42 : heroTop + heroH * 0.43;

      // Section transition progress p1 (Hero -> Inside) & p3 (Inside -> Shop card)
      const p1 = insideRect ? clamp(1 - insideRect.top / vh) : 0;
      const p3 = shopRect ? clamp((vh - shopRect.top) / (0.72 * vh)) : 0;
      const heroFade = clamp(1 - 1.6 * p1);

      const jT = Math.round(target);
      const baseJ = Math.floor(pos);
      let poolCursor = 0;

      for (let dj = -5; dj <= 5; dj++) {
        const j = baseJ + dj;
        if (j === jT) continue;
        const bundle = pool[poolCursor++];
        if (!bundle) continue;

        const flv = flvs[modIdx(j)];
        applyBundleTexture(bundle, flv);

        const k = j - pos;
        const st = evalArcSlot(k, cx, cy, u, xSpread);
        if (!rm) {
          const b = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * j);
          st.y -= (0.5 * b + 0.5) * 9 * u;
          st.rz += 0.4 * b;
        }
        st.op *= heroFade;
        bundle.slotOffset = Math.round(j - target);
        placeBundle(bundle, st);
      }
      while (poolCursor < pool.length) {
        pool[poolCursor++].group.visible = false;
      }

      // Compute Traveller States: A (Hero) -> B (Inside) -> C (Shop Card)
      const activeFlv = flvs[modIdx(jT)];
      applyBundleTexture(traveller, activeFlv);

      const stateA = evalArcSlot(jT - pos, cx, cy, u, xSpread);
      if (!rm) {
        const b = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * jT);
        stateA.y -= (0.5 * b + 0.5) * 9 * u;
        stateA.rz += 0.4 * b;
      }

      // State B: Section 2 pinned #inBar
      const stormSpin = rm ? 0 : 720 * stormProgressRef.current;
      const bob = rm ? 0 : Math.sin((now / 2600) * Math.PI * 2) * 6;
      const stateB: PouchState = inBarRect && inBarRect.width > 0
        ? {
            x: inBarRect.left + inBarRect.width / 2,
            y: inBarRect.top + inBarRect.height / 2 + bob,
            h: inBarRect.height,
            rz: 12,
            ry: flipAngle + stormSpin,
            rx: 0,
            z: 0,
            op: 1,
            sx: 1,
            sy: 1,
            shadow: 1,
          }
        : { ...stateA };

      // State C: Matching card in #shop
      const cardPkEl = cardPkRefs.current[activeFlv.id];
      const cardPkRect = cardPkEl?.getBoundingClientRect();
      const tilt = cardTiltsRef.current[activeFlv.id] || { x: 0, y: 0 };
      const nearestTurn = Math.round((flipAngle + stormSpin) / 360) * 360;

      let stateC: PouchState = { ...stateB };
      if (cardPkRect && cardPkRect.width > 0) {
        // Hide cleanly once shop section scrolls well above viewport
        const offTopFade = cardPkRect.bottom < -40 ? clamp(1 + (cardPkRect.bottom + 40) / 140) : 1;
        stateC = {
          x: cardPkRect.left + cardPkRect.width / 2,
          y: cardPkRect.top + cardPkRect.height / 2,
          h: cardPkRect.height,
          rz: 0,
          ry: nearestTurn + tilt.x * 14,
          rx: -tilt.y * 14,
          z: 30,
          op: offTopFade,
          sx: 1,
          sy: 1,
          shadow: 0.72,
        };
      }

      // Click poke squash on live card
      if (pokeRef.current && pokeRef.current.flavourId === activeFlv.id) {
        const dt = now - pokeRef.current.startTime;
        if (dt < 500) {
          const pt = dt / 500;
          if (pt < 0.3) {
            const k = pt / 0.3;
            stateC.sx = lerp(1, 1.07, k);
            stateC.sy = lerp(1, 0.92, k);
          } else if (pt < 0.6) {
            const k = (pt - 0.3) / 0.3;
            stateC.sx = lerp(1.07, 0.97, k);
            stateC.sy = lerp(0.92, 1.04, k);
          } else {
            const k = (pt - 0.6) / 0.4;
            stateC.sx = lerp(0.97, 1, k);
            stateC.sy = lerp(1.04, 1, k);
          }
        } else {
          pokeRef.current = null;
        }
      }

      let finalTraveller = stateA;
      if (p1 > 0) {
        finalTraveller = lerpState(stateA, stateB, easeInOutSine(p1));
      }
      if (p3 > 0) {
        finalTraveller = lerpState(finalTraveller, stateC, easeInOutSine(p3));
      }

      traveller.slotOffset = 0;
      placeBundle(traveller, finalTraveller);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      frontGeo.dispose();
      backGeo.dispose();
      shadowGeo.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      for (const b of [...pool, traveller]) {
        b.frontMat.dispose();
        b.backMat.dispose();
        b.shadowMat.dispose();
      }
      renderer.dispose();
    };
  }, [assets]);

  return <canvas ref={canvasRef} id="gl" aria-hidden="true" />;
};
