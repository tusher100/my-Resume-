// Test animations with an on/off panel. Delete this file, assets/fx.css and their
// two lines in index.html to remove everything.
(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const FX = [
    ['scramble', 'Headline decode'],
    ['words',    'Heading word reveal'],
    ['progress', 'Scroll progress bar'],
    ['tilt',     '3D tilt + spotlight'],
    ['magnetic', 'Magnetic buttons'],
    ['float',    'Floating photo card'],
    ['marquee',  'Marquee reacts to scroll'],
  ];
  const saved = JSON.parse(localStorage.getItem('fx') || 'null');
  const on = {};
  FX.forEach(([k]) => { on[k] = saved ? !!saved[k] : !reduce; });
  const apply = () => FX.forEach(([k]) => root.classList.toggle('fx-' + k, on[k]));
  const save = () => localStorage.setItem('fx', JSON.stringify(on));
  apply();

  /* ── 1. headline decode ── */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/';
  function scrambleText(node, delay) {
    if (node._fxFinal === undefined) node._fxFinal = node.textContent;   // remember the real text once
    const final = node._fxFinal;
    clearTimeout(node._fxStart); clearInterval(node._fxTimer);           // restart cleanly if re-triggered
    node.textContent = final;
    let frame = 0;
    const total = 10 + final.length * 2;
    node._fxStart = setTimeout(() => {
      node._fxTimer = setInterval(() => {
        frame++;
        if (frame >= total) { clearInterval(node._fxTimer); node.textContent = final; return; }
        node.textContent = final.split('').map((ch, i) => {
          if (ch === ' ' || ch === '.') return ch;
          return frame > i * 2 + 6 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }).join('');
      }, 40);
    }, delay);
  }
  function runScramble() {
    const h1 = document.querySelector('.hero h1');
    if (!h1) return;
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 2 });
    let n, i = 0;
    while ((n = walker.nextNode())) scrambleText(n, 350 + i++ * 140);
  }
  if (on.scramble) runScramble();
  document.querySelector('.hero h1')?.addEventListener('mouseenter', () => { if (on.scramble) runScramble(); });

  /* ── 2. word-by-word heading reveal ── */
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

  /* ── 3. scroll progress + 7. marquee lean ── */
  const bar = document.createElement('div'); bar.className = 'fx-bar'; document.body.appendChild(bar);
  const marquee = document.querySelector('.marquee');
  let lastY = scrollY, vel = 0, ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      vel = scrollY - lastY; lastY = scrollY;
      if (marquee) {
        const skew = on.marquee ? Math.max(-8, Math.min(8, vel * 0.35)) : 0;
        marquee.style.transform = `rotate(-1.5deg) skewX(${-skew}deg)`;
        clearTimeout(onScroll.t);
        onScroll.t = setTimeout(() => { marquee.style.transform = ''; }, 140);
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ── 4. 3D tilt + spotlight ── */
  if (fine) {
    document.querySelectorAll('.app, .quick a, .feat, .bridge, .skills>div').forEach(card => {
      const spot = document.createElement('span'); spot.className = 'fx-spot'; card.prepend(spot);
      card.addEventListener('mousemove', e => {
        if (!on.tilt) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--fx-x', x * 100 + '%');
        card.style.setProperty('--fx-y', y * 100 + '%');
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ── 5. magnetic buttons (uses `translate`, so hover transforms still work) ── */
  if (fine) {
    document.querySelectorAll('.btn, .badge, .socials a, .cta-tile .arrow, .cta-wrap').forEach(el => {
      const pull = el.classList.contains('cta-wrap') ? 0.12 : 0.3;
      el.style.transition = (getComputedStyle(el).transition || '') + ', translate .35s cubic-bezier(.2,.8,.2,1)';
      el.addEventListener('mousemove', e => {
        if (!on.magnetic) return;
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * pull}px ${(e.clientY - r.top - r.height / 2) * pull}px`;
      });
      el.addEventListener('mouseleave', () => { el.style.translate = ''; });
    });
  }

  /* ── test panel ── */
  const panel = document.createElement('div');
  panel.className = 'fx-panel' + (localStorage.getItem('fx-min') ? ' min' : '');
  panel.innerHTML = `<h6><span>Animation test</span><button type="button" aria-label="Collapse">${localStorage.getItem('fx-min') ? '+' : '–'}</button></h6>` +
    FX.map(([k, label]) => `<label><input type="checkbox" data-k="${k}" ${on[k] ? 'checked' : ''}>${label}</label>`).join('') +
    `<div class="row"><button type="button" data-all="1">All on</button><button type="button" data-all="0">All off</button></div>`;
  document.body.appendChild(panel);
  panel.addEventListener('change', e => {
    const k = e.target.dataset.k; if (!k) return;
    on[k] = e.target.checked; apply(); save();
    if (k === 'scramble' && on[k]) runScramble();
    if (k === 'tilt' && !on[k]) document.querySelectorAll('.app,.quick a,.feat,.bridge,.skills>div').forEach(c => c.style.transform = '');
  });
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.all) {
      FX.forEach(([k]) => { on[k] = b.dataset.all === '1'; });
      panel.querySelectorAll('input').forEach(i => { i.checked = on[i.dataset.k]; });
      apply(); save(); if (on.scramble) runScramble();
    } else {
      const min = panel.classList.toggle('min');
      b.textContent = min ? '+' : '–';
      min ? localStorage.setItem('fx-min', '1') : localStorage.removeItem('fx-min');
    }
  });
})();
