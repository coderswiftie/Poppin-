import * as THREE from 'three';
import { Flavour } from '../data/flavours';

export const POUCH_ASPECT = 1.444; // height / width (720 x 1040)
const CW = 720;
const CH = Math.round(CW * POUCH_ASPECT); // 1040
const CRIMP_RATIO = 0.065;

export interface PouchAssetPack {
  frontTextures: Record<string, THREE.CanvasTexture>;
  backTextures: Record<string, THREE.CanvasTexture>;
  frontDataUrls: Record<string, string>;
  backDataUrls: Record<string, string>;
  bitDataUrls: Record<string, string[]>;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawFoxnut(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  seed: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Subtle drop shadow
  ctx.beginPath();
  ctx.arc(4, 7, radius * 1.01, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(37, 33, 43, 0.25)';
  ctx.fill();

  // Organic bumpy lotus seed puff silhouette
  ctx.beginPath();
  const pts = 14;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble =
      1 +
      0.085 * Math.sin(a * 3 + seed) +
      0.055 * Math.cos(a * 5 - seed * 1.7);
    const px = Math.cos(a) * radius * wobble;
    const py = Math.sin(a) * radius * 0.92 * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(
    -radius * 0.28,
    -radius * 0.28,
    radius * 0.1,
    0,
    0,
    radius * 1.15
  );
  grad.addColorStop(0, '#FFFDF7');
  grad.addColorStop(0.6, '#FFF1D6');
  grad.addColorStop(1, '#E5C79C');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(2.5, radius * 0.08);
  ctx.strokeStyle = '#25212B';
  ctx.stroke();

  // Characteristic roasted makhana cleft / crease
  ctx.beginPath();
  ctx.moveTo(-radius * 0.35, -radius * 0.1);
  ctx.quadraticCurveTo(0, radius * 0.22, radius * 0.32, -radius * 0.08);
  ctx.lineWidth = Math.max(2, radius * 0.065);
  ctx.strokeStyle = '#8F633B';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Roasted seasoning speckles
  const speckColors = ['#A86832', '#25212B', '#D97236'];
  for (let s = 0; s < 6; s++) {
    const ang = seed * 2.1 + s * 1.17;
    const dist = radius * (0.25 + ((s * 37) % 45) / 100);
    ctx.beginPath();
    ctx.arc(
      Math.cos(ang) * dist,
      Math.sin(ang) * dist * 0.85,
      Math.max(1.5, radius * 0.045),
      0,
      Math.PI * 2
    );
    ctx.fillStyle = speckColors[s % speckColors.length];
    ctx.fill();
  }

  ctx.restore();
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  fill: string,
  stroke?: string
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawMotifDetails(ctx: CanvasRenderingContext2D, flavour: Flavour) {
  const cx = CW / 2;
  const cy = CH * 0.57;

  // Radial pop-art rays behind foxnuts
  ctx.save();
  ctx.translate(cx, cy);
  const rayCount = 14;
  for (let i = 0; i < rayCount; i++) {
    const a0 = (i / rayCount) * Math.PI * 2;
    const a1 = a0 + (Math.PI / rayCount) * 0.82;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 290, a0, a1);
    ctx.closePath();
    ctx.fillStyle =
      flavour.isDarkBg ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }
  ctx.restore();

  // Accent graphic ring / splash behind puffs
  drawStarburst(
    ctx,
    cx,
    cy,
    225,
    172,
    14,
    flavour.accent,
    '#25212B'
  );

  // Flavour-specific illustrations around the star
  ctx.save();
  if (flavour.motifType === 'peri') {
    // Red chillies
    for (const [x, y, r] of [
      [155, 515, -0.5],
      [560, 505, 0.7],
      [175, 725, 0.4],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.beginPath();
      ctx.moveTo(-12, -32);
      ctx.quadraticCurveTo(22, 0, 4, 42);
      ctx.quadraticCurveTo(-22, 12, -12, -32);
      ctx.fillStyle = '#E5261F';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -32);
      ctx.lineTo(-14, -46);
      ctx.strokeStyle = '#B8E34A';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
  } else if (flavour.motifType === 'cream') {
    // Crispy green onion rings
    for (const [x, y, rad] of [
      [158, 520, 28],
      [565, 510, 26],
      [545, 720, 30],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#FFF8E9';
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, rad * 0.52, 0, Math.PI * 2);
      ctx.strokeStyle = '#3C8D2F';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  } else if (flavour.motifType === 'salt') {
    // Himalayan pink salt crystal chunks & sparkles
    for (const [x, y, s] of [
      [152, 525, 24],
      [568, 515, 22],
      [175, 725, 20],
      [545, 725, 25],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s);
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.4);
      ctx.lineTo(0, -s);
      ctx.lineTo(s, -s * 0.2);
      ctx.lineTo(s * 0.6, s);
      ctx.lineTo(-s * 0.7, s * 0.7);
      ctx.closePath();
      ctx.fillStyle = '#FFF8E9';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.restore();
    }
  } else if (flavour.motifType === 'cheese') {
    // Golden cheese wedges
    for (const [x, y, rot] of [
      [154, 520, -0.3],
      [564, 515, 0.45],
      [540, 725, -0.25],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-30, 18);
      ctx.lineTo(32, 18);
      ctx.lineTo(14, -26);
      ctx.closePath();
      ctx.fillStyle = '#FF9F1C';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-4, 6, 5, 0, Math.PI * 2);
      ctx.arc(12, 10, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFE66D';
      ctx.fill();
      ctx.restore();
    }
  } else if (flavour.motifType === 'tomato') {
    // Tangy cherry tomatoes
    for (const [x, y] of [
      [155, 520],
      [565, 510],
      [172, 725],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#E62E25';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      // calyx star
      drawStarburst(ctx, x, y - 16, 12, 5, 5, '#B8E34A', '#25212B');
    }
  } else if (flavour.motifType === 'mint') {
    // Fresh pudina mint leaves
    for (const [x, y, rot] of [
      [155, 520, -0.5],
      [565, 510, 0.55],
      [545, 720, -0.35],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.quadraticCurveTo(30, -8, 0, 34);
      ctx.quadraticCurveTo(-30, -8, 0, -34);
      ctx.fillStyle = '#B8E34A';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(0, 24);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  // Cluster of plump popped foxnuts (makhana) in the hero graphic zone
  drawFoxnut(ctx, cx - 72, cy - 36, 56, -0.25, flavour.index + 1.1);
  drawFoxnut(ctx, cx + 68, cy - 42, 54, 0.35, flavour.index + 2.4);
  drawFoxnut(ctx, cx - 54, cy + 56, 52, 0.2, flavour.index + 3.7);
  drawFoxnut(ctx, cx + 60, cy + 54, 58, -0.3, flavour.index + 4.9);
  drawFoxnut(ctx, cx, cy + 4, 68, 0.08, flavour.index + 6.2);
}

function drawCrimpSeals(ctx: CanvasRenderingContext2D, baseColor: string) {
  const sealH = Math.round(CH * CRIMP_RATIO);
  // Top & bottom darker tinted bands + vertical crimp ridges
  for (const yStart of [0, CH - sealH]) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, yStart, CW, sealH);
    ctx.fillStyle = 'rgba(37, 33, 43, 0.16)';
    ctx.fillRect(0, yStart, CW, sealH);

    // Vertical crimp teeth
    const step = 12;
    for (let x = 0; x < CW; x += step) {
      ctx.fillStyle =
        (x / step) % 2 === 0
          ? 'rgba(255,255,255,0.22)'
          : 'rgba(37,33,43,0.18)';
      ctx.fillRect(x, yStart, step / 2, sealH);
    }

    // Seal seam line
    const seamY = yStart === 0 ? sealH : yStart;
    ctx.fillStyle = '#25212B';
    ctx.fillRect(0, seamY - 3, CW, 5);
  }
}

function drawFoilSheen(ctx: CanvasRenderingContext2D) {
  const sheen = ctx.createLinearGradient(0, 0, CW, 0);
  sheen.addColorStop(0, 'rgba(37,33,43,0.14)');
  sheen.addColorStop(0.18, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(0.78, 'rgba(37,33,43,0.06)');
  sheen.addColorStop(1, 'rgba(37,33,43,0.18)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, CW, CH);
}

function renderFrontCanvas(flavour: Flavour): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d')!;

  // Base fill
  ctx.fillStyle = flavour.color;
  ctx.fillRect(0, 0, CW, CH);

  // Subtle retro halftone dots near top & bottom
  ctx.fillStyle = flavour.isDarkBg
    ? 'rgba(255, 248, 233, 0.12)'
    : 'rgba(37, 33, 43, 0.08)';
  for (let y = 90; y < CH - 90; y += 28) {
    for (let x = 24; x < CW; x += 28) {
      ctx.beginPath();
      ctx.arc(x + ((y / 28) % 2) * 14, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer pop-art comic frame border inside the bag
  drawRoundedRect(ctx, 26, 88, CW - 52, CH - 176, 26);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#25212B';
  ctx.stroke();

  // Top "POPPED NOT FRIED" pill
  ctx.save();
  ctx.translate(CW / 2, 134);
  drawRoundedRect(ctx, -155, -22, 310, 44, 22);
  ctx.fillStyle = '#25212B';
  ctx.fill();
  ctx.font = '500 19px "DM Mono", monospace';
  ctx.fillStyle = '#FFF8E9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POPPED · NOT FRIED', 0, 1);
  ctx.restore();

  // POPPIN' Wordmark with thick pop-art offset shadow
  ctx.save();
  ctx.font = '400 108px "Archivo Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const brandY = 224;
  ctx.fillStyle = '#25212B';
  ctx.fillText("POPPIN'", CW / 2 + 7, brandY + 7);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#25212B';
  ctx.strokeText("POPPIN'", CW / 2, brandY);
  ctx.fillStyle = '#FFF8E9';
  ctx.fillText("POPPIN'", CW / 2, brandY);
  ctx.restore();

  // Flavour Name (2 stacked lines)
  ctx.save();
  ctx.font = '400 56px "Archivo Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const [l1, l2] = flavour.shortLines;
  ctx.fillStyle = flavour.isDarkBg ? '#FFE66D' : '#25212B';
  ctx.fillText(l1, CW / 2, 312);
  ctx.fillText(l2, CW / 2, 366);
  ctx.restore();

  // Sticker badge on right shoulder
  ctx.save();
  ctx.translate(572, 412);
  ctx.rotate(0.14);
  drawStarburst(ctx, 0, 0, 62, 49, 12, flavour.accent, '#25212B');
  ctx.font = '800 16px "Inter", sans-serif';
  ctx.fillStyle = '#25212B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ZERO', 0, -9);
  ctx.fillText('BORING', 0, 9);
  ctx.restore();

  // Central Foxnuts + Flavour Illustration
  drawMotifDetails(ctx, flavour);

  // Bottom bar strip: Roasted Indian Foxnuts + 30g
  drawRoundedRect(ctx, 48, CH - 186, CW - 96, 72, 18);
  ctx.fillStyle = '#FFF8E9';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#25212B';
  ctx.stroke();

  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillStyle = '#25212B';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INDIAN FOXNUTS', 74, CH - 157);
  ctx.font = '500 17px "DM Mono", monospace';
  ctx.fillText('GLUTEN-FREE · SOURCE OF PROTEIN', 74, CH - 131);

  // Net weight pill
  drawRoundedRect(ctx, CW - 142, CH - 172, 74, 44, 12);
  ctx.fillStyle = flavour.accent;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#25212B';
  ctx.stroke();
  ctx.font = '400 22px "Archivo Black", sans-serif';
  ctx.fillStyle = '#25212B';
  ctx.textAlign = 'center';
  ctx.fillText(`${flavour.weightG}g`, CW - 105, CH - 149);

  drawCrimpSeals(ctx, flavour.color);
  drawFoilSheen(ctx);

  return canvas;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
    currY += lineHeight;
  }
  return currY;
}

function renderBackCanvas(flavour: Flavour): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = flavour.color;
  ctx.fillRect(0, 0, CW, CH);

  // Wordmark & flavour subhead
  const ink = flavour.isDarkBg ? '#FFF8E9' : '#25212B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 58px "Archivo Black", sans-serif';
  ctx.fillStyle = ink;
  ctx.fillText("POPPIN'", CW / 2, 132);

  ctx.font = '500 24px "DM Mono", monospace';
  ctx.fillText(`${flavour.name.toUpperCase()} · ${flavour.weightG} G`, CW / 2, 178);

  // Nutrition facts card (Cream #FFF8E9)
  const panelX = 86;
  const panelY = 216;
  const panelW = CW - 172;
  const panelH = 416;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 22);
  ctx.fillStyle = 'rgba(255, 248, 233, 0.96)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#25212B';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#25212B';
  ctx.font = '400 36px "Archivo Black", sans-serif';
  ctx.fillText('NUTRITION FACTS', panelX + 28, panelY + 42);

  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText(`Serving size: ${flavour.nutrition.servingSize}`, panelX + 28, panelY + 78);

  // Heavy divider
  ctx.fillStyle = '#25212B';
  ctx.fillRect(panelX + 28, panelY + 98, panelW - 56, 5);

  const rows: Array<[string, string, boolean]> = [
    ['Energy', `${flavour.nutrition.energyKcal} kcal`, true],
    ['Protein', `${flavour.nutrition.proteinG} g`, true],
    ['Dietary Fibre', `${flavour.nutrition.fibreG} g`, true],
    ['Total Fat', `${flavour.nutrition.fatG} g`, false],
    ['Carbohydrate', `${flavour.nutrition.carbsG} g`, false],
    ['Sugars', `${flavour.nutrition.sugarG} g`, false],
    ['Gluten', '0 g (Naturally Free)', false],
  ];

  rows.forEach(([label, val, bold], idx) => {
    const ry = panelY + 130 + idx * 40;
    ctx.font = `${bold ? '500' : '400'} 21px "DM Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#25212B';
    ctx.fillText(label, panelX + 28, ry);
    ctx.textAlign = 'right';
    ctx.fillText(val, panelX + panelW - 28, ry);

    if (idx < rows.length - 1) {
      ctx.fillStyle = 'rgba(37, 33, 43, 0.16)';
      ctx.fillRect(panelX + 28, ry + 18, panelW - 56, 2);
    }
  });

  // Ingredients
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.fillText('INGREDIENTS', CW / 2, 668);

  ctx.font = '500 19px "Inter", sans-serif';
  wrapText(ctx, flavour.ingredients, CW / 2, 704, CW - 140, 26);

  // Barcode box
  const bcW = 240;
  const bcH = 82;
  const bcX = CW / 2 - bcW / 2;
  const bcY = 820;
  drawRoundedRect(ctx, bcX, bcY, bcW, bcH, 12);
  ctx.fillStyle = '#FFF8E9';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#25212B';
  ctx.stroke();

  let bx = bcX + 22;
  let s = (flavour.index + 1) * 1337;
  while (bx < bcX + bcW - 24) {
    s = (s * 16807) % 2147483647;
    const bw = (s % 4) + 2;
    ctx.fillStyle = '#25212B';
    ctx.fillRect(bx, bcY + 12, bw, 46);
    bx += bw + ((s >> 2) % 4) + 2;
  }
  ctx.font = '500 14px "DM Mono", monospace';
  ctx.fillStyle = '#25212B';
  ctx.textAlign = 'center';
  ctx.fillText(`8 904210 00${flavour.index + 1}42`, CW / 2, bcY + 69);

  // Footer tagline
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillStyle = ink;
  ctx.fillText('POPPED, NOT FRIED · STAY CRUNCHY.', CW / 2, 932);

  drawCrimpSeals(ctx, flavour.color);
  drawFoilSheen(ctx);

  return canvas;
}

function renderBitSprite(flavour: Flavour, variant: number): string {
  const size = 180;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const mid = size / 2;

  if (variant === 0) {
    // Popped Foxnut puff!
    drawFoxnut(ctx, mid, mid, 58, (flavour.index * 0.4) % 1, flavour.index * 3.1 + 1);
  } else if (variant === 1) {
    // Pop-art 4-point sparkle star in flavour accent
    drawStarburst(ctx, mid, mid, 56, 22, 4, flavour.accent, '#25212B');
  } else {
    // Flavour ingredient motif!
    if (flavour.motifType === 'peri') {
      ctx.save();
      ctx.translate(mid, mid);
      ctx.rotate(-0.4);
      ctx.beginPath();
      ctx.moveTo(-14, -42);
      ctx.quadraticCurveTo(30, 0, 8, 52);
      ctx.quadraticCurveTo(-28, 16, -14, -42);
      ctx.fillStyle = '#E5261F';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.restore();
    } else if (flavour.motifType === 'cream') {
      ctx.beginPath();
      ctx.arc(mid, mid, 38, 0, Math.PI * 2);
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#FFF8E9';
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
    } else if (flavour.motifType === 'salt') {
      drawStarburst(ctx, mid, mid, 46, 28, 6, '#FFF8E9', '#25212B');
    } else if (flavour.motifType === 'cheese') {
      ctx.beginPath();
      ctx.moveTo(mid - 42, mid + 28);
      ctx.lineTo(mid + 44, mid + 28);
      ctx.lineTo(mid + 16, mid - 36);
      ctx.closePath();
      ctx.fillStyle = '#FFE66D';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
    } else if (flavour.motifType === 'tomato') {
      ctx.beginPath();
      ctx.arc(mid, mid + 6, 36, 0, Math.PI * 2);
      ctx.fillStyle = '#E62E25';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      drawStarburst(ctx, mid, mid - 22, 16, 6, 5, '#B8E34A', '#25212B');
    } else {
      ctx.save();
      ctx.translate(mid, mid);
      ctx.rotate(-0.3);
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.quadraticCurveTo(40, -10, 0, 48);
      ctx.quadraticCurveTo(-40, -10, 0, -48);
      ctx.fillStyle = '#B8E34A';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#25212B';
      ctx.stroke();
      ctx.restore();
    }
  }
  return c.toDataURL('image/png');
}

export async function createPouchAssets(flavours: Flavour[]): Promise<PouchAssetPack> {
  try {
    await Promise.all([
      document.fonts.load('400 64px "Archivo Black"'),
      document.fonts.load('500 24px "DM Mono"'),
      document.fonts.load('800 24px "Inter"'),
    ]);
  } catch {
    // Proceed cleanly if font API falls back
  }

  const frontTextures: Record<string, THREE.CanvasTexture> = {};
  const backTextures: Record<string, THREE.CanvasTexture> = {};
  const frontDataUrls: Record<string, string> = {};
  const backDataUrls: Record<string, string> = {};
  const bitDataUrls: Record<string, string[]> = {};

  for (const flavour of flavours) {
    const fc = renderFrontCanvas(flavour);
    const bc = renderBackCanvas(flavour);

    const ft = new THREE.CanvasTexture(fc);
    ft.colorSpace = THREE.SRGBColorSpace;
    ft.anisotropy = 8;

    const bt = new THREE.CanvasTexture(bc);
    bt.colorSpace = THREE.SRGBColorSpace;
    bt.anisotropy = 8;

    frontTextures[flavour.id] = ft;
    backTextures[flavour.id] = bt;
    frontDataUrls[flavour.id] = fc.toDataURL('image/png');
    backDataUrls[flavour.id] = bc.toDataURL('image/png');
    bitDataUrls[flavour.id] = [
      renderBitSprite(flavour, 0),
      renderBitSprite(flavour, 1),
      renderBitSprite(flavour, 2),
    ];
  }

  return {
    frontTextures,
    backTextures,
    frontDataUrls,
    backDataUrls,
    bitDataUrls,
  };
}
