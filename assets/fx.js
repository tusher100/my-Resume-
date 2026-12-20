// Page animations: heading word reveal, scroll progress bar, 3D tilt + spotlight,
// magnetic buttons, floating photo card, marquee that reacts to scroll.
// All are skipped for visitors who ask their device to reduce motion.
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  ['words', 'progress', 'tilt', 'magnetic', 'float', 'marquee'].forEach(k => root.classList.add('fx-' + k));

  /* ── heading word reveal ── */
  document.querySelectorAll('section h2').forEach(h2 => {
    const walk = el => [...el.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'fx-w';
          const inner = document.createElement('span'); inner.textContent = part;
          w.appendChild(inner); frag.appendChild(w);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') walk(node);
    });
    walk(h2);
    h2.querySelectorAll('.fx-w>span').forEach((s, i) => { s.style.transitionDelay = i * 70 + 'ms'; });
  });
  const wio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('fx-in'); wio.unobserve(e.target); }
  }), { threshold: .3 });
  document.querySelectorAll('section h2').forEach(h => wio.observe(h));

  /* ── scroll progress bar + marquee lean ── */
  const bar = document.createElement('div'); bar.className = 'fx-bar'; document.body.appendChild(bar);
  const marquee = document.querySelector('.marquee');
  let lastY = scrollY, ticking = false, settle;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      const vel = scrollY - lastY; lastY = scrollY;
      if (marquee) {
        const skew = Math.max(-8, Math.min(8, vel * 0.35));
        marquee.style.transform = `rotate(-1.5deg) skewX(${-skew}deg)`;
        clearTimeout(settle);
        settle = setTimeout(() => { marquee.style.transform = ''; }, 140);
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (!fine) return;   // tilt and magnetic need a mouse

  /* ── 3D tilt + spotlight ── */
  document.querySelectorAll('.app, .quick a, .feat, .bridge, .skills>div').forEach(card => {
    const spot = document.createElement('span'); spot.className = 'fx-spot'; card.prepend(spot);
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--fx-x', x * 100 + '%');
      card.style.setProperty('--fx-y', y * 100 + '%');
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ── magnetic buttons (uses `translate`, so hover transforms still work) ── */
  document.querySelectorAll('.btn, .badge, .socials a, .cta-tile .arrow, .cta-wrap').forEach(el => {
    const pull = el.classList.contains('cta-wrap') ? 0.12 : 0.3;
    el.style.transition = (getComputedStyle(el).transition || '') + ', translate .35s cubic-bezier(.2,.8,.2,1)';
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * pull}px ${(e.clientY - r.top - r.height / 2) * pull}px`;
    });
    el.addEventListener('mouseleave', () => { el.style.translate = ''; });
  });
})();
