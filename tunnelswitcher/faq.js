(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DURATION = 240;

  const easeInOutCubic = t => (
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  );

  const setMask = (element, value) => {
    element.style.webkitMaskImage = value;
    element.style.maskImage = value;
  };

  for (const item of document.querySelectorAll('#faq details')) {
    const summary = item.querySelector('summary');
    const panel = item.querySelector('.faq-answer');
    const inner = item.querySelector('.faq-answer-inner');
    if (!summary || !panel || !inner) continue;

    let frame = null;
    let progress = item.open ? 1 : 0;
    let target = progress;
    let startProgress = progress;
    let startTime = 0;
    let duration = DURATION;
    let fullHeight = 0;

    const clearStyles = () => {
      panel.style.height = '';
      setMask(inner, '');
    };

    const applyFrame = p => {
      const h = p * fullHeight;
      panel.style.height = `${h}px`;

      if (p <= 0.001) {
        setMask(inner, 'linear-gradient(to bottom, transparent, transparent)');
        return;
      }

      if (p >= 0.999) {
        setMask(inner, '');
        return;
      }

      const maxFeather = Math.min(56, fullHeight * 0.7);
      const feather = maxFeather * Math.min(1, (1 - p) * 4);
      let mask;

      if (h >= feather) {
        const solidEnd = Math.max(0, h - feather);
        mask = `linear-gradient(to bottom, #000 0px, #000 ${solidEnd.toFixed(1)}px, transparent ${h.toFixed(1)}px)`;
      } else {
        const topAlpha = feather > 0 ? Math.max(0, Math.min(1, h / feather)) : 0;
        mask = `linear-gradient(to bottom, rgba(0, 0, 0, ${topAlpha.toFixed(3)}) 0px, transparent ${h.toFixed(1)}px)`;
      }

      setMask(inner, mask);
    };

    const finish = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      progress = target;
      item.open = target === 1;
      clearStyles();
    };

    const tick = now => {
      const elapsed = now - startTime;
      const t = duration > 0 ? Math.min(1, elapsed / duration) : 1;
      progress = startProgress + (target - startProgress) * easeInOutCubic(t);
      applyFrame(progress);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    summary.addEventListener('click', event => {
      if (reducedMotion.matches) return;
      event.preventDefault();

      const opening = frame !== null ? target === 0 : !item.open;
      if (frame === null) {
        progress = item.open ? 1 : 0;
        item.open = true;
      } else {
        cancelAnimationFrame(frame);
      }

      fullHeight = inner.offsetHeight;
      target = opening ? 1 : 0;
      startProgress = progress;
      startTime = performance.now();
      duration = Math.max(80, DURATION * Math.abs(target - startProgress));
      applyFrame(progress);
      frame = requestAnimationFrame(tick);
    });

    reducedMotion.addEventListener?.('change', () => {
      if (reducedMotion.matches && frame !== null) finish();
    });
  }
})();
