export function flyImageToCart(
  sourceEl: HTMLElement | null,
  imageSrc: string,
  reducedMotion: boolean,
  onComplete?: () => void
) {
  const basketEl = document.getElementById('basket-chip');
  if (!sourceEl || !basketEl || reducedMotion) {
    onComplete?.();
    return;
  }

  const sr = sourceEl.getBoundingClientRect();
  const br = basketEl.getBoundingClientRect();

  if (sr.width === 0 || br.width === 0) {
    onComplete?.();
    return;
  }

  const clone = document.createElement('img');
  clone.src = imageSrc;
  clone.alt = '';
  clone.setAttribute('aria-hidden', 'true');
  clone.style.position = 'fixed';
  clone.style.left = `${sr.left}px`;
  clone.style.top = `${sr.top}px`;
  clone.style.width = `${sr.width}px`;
  clone.style.height = `${sr.height}px`;
  clone.style.objectFit = 'contain';
  clone.style.zIndex = '90';
  clone.style.pointerEvents = 'none';
  clone.style.filter = 'drop-shadow(0 12px 16px rgba(37, 33, 43, 0.28))';
  clone.style.transformOrigin = 'center center';
  document.body.appendChild(clone);

  const sx = sr.left + sr.width / 2;
  const sy = sr.top + sr.height / 2;
  const bx = br.left + br.width / 2;
  const by = br.top + br.height / 2;
  const dx = bx - sx;
  const dy = by - sy;

  const lift = Math.min(160, 0.35 * Math.abs(dy) + 60);
  const endScale = Math.min(0.22, 30 / Math.max(1, sr.height));

  const anim = clone.animate(
    [
      {
        transform: 'translate(0px, 0px) scale(1) rotate(0deg)',
        opacity: 1,
      },
      {
        transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(${0.45 + endScale}) rotate(-10deg)`,
        opacity: 1,
        offset: 0.45,
      },
      {
        transform: `translate(${dx}px, ${dy}px) scale(${endScale}) rotate(-18deg)`,
        opacity: 0.15,
      },
    ],
    {
      duration: 860,
      easing: 'cubic-bezier(0.5, 0, 0.2, 1)',
      fill: 'forwards',
    }
  );

  anim.onfinish = () => {
    clone.remove();
    basketEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.22)' },
        { transform: 'scale(1)' },
      ],
      { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    onComplete?.();
  };
}
