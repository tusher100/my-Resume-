(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* Theme toggle — remembered across visits */
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme');
  themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
    document.querySelector('meta[name="theme-color"]')
      .setAttribute('content', next === 'dark' ? '#141311' : '#f3efe6');
  });

  /* Local time in Cyberjaya */
  var clock = document.getElementById('clock');
  var fmt = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur'
  });
  function tick() { clock.textContent = fmt.format(new Date()); }
  tick();
  setInterval(tick, 15000);

  document.getElementById('year').textContent = new Date().getFullYear();

  /* Publication filters */
  var filters = document.querySelectorAll('.filter');
  var pubs = document.querySelectorAll('.pub');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on);
      });
      pubs.forEach(function (p) {
        p.hidden = f !== 'all' && p.dataset.kind.split(' ').indexOf(f) === -1;
      });
    });
  });

  /* Copy email */
  var copy = document.getElementById('copy');
  copy.addEventListener('click', function () {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(copy.dataset.email).then(function () {
      copy.textContent = 'Copied';
      copy.classList.add('is-done');
      setTimeout(function () {
        copy.textContent = 'Copy';
        copy.classList.remove('is-done');
      }, 1800);
    });
  });

  /* Active section in the side nav */
  var links = {};
  document.querySelectorAll('.toc a').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var sections = document.querySelectorAll('.section');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.remove('is-active'); });
        if (links[e.target.id]) links[e.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    sections.forEach(function (s) { spy.observe(s); });

    /* Gentle reveal on scroll */
    var items = document.querySelectorAll('.section > *, .foot');
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          rev.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) {
      el.classList.add('reveal');
      rev.observe(el);
    });
  }
})();
