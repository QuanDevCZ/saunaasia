/* ============================================================
   Restaurace Sauna Asia — shared behaviour for every page
   nav · image sliders · scroll motion (GSAP + ScrollTrigger + Lenis)
   Everything degrades: without GSAP or with reduced motion the page
   is fully visible and static.
   ============================================================ */

'use strict';

var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- nav ---------- */

function wireNav() {
  var nav = document.querySelector('.nav');
  if (!nav) return;

  var toggle = nav.querySelector('.nav__toggle');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  var ticking = false;
  function update() {
    ticking = false;
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/* ---------- image sliders (offer rows) ----------
   The track holds N cards. Normal rows show card[1] flush right with card[0]
   peeking on the left; flipped rows show card[0] flush left with card[1]
   peeking on the right. Advancing slides one card width, then moves the
   first card to the end and resets — an endless loop with no clones. */

function wireSlider(slider) {
  var viewport = slider.querySelector('.slider__viewport');
  var track = slider.querySelector('.slider__track');
  var count = slider.querySelector('.slider__count');
  var flip = !!slider.closest('.offer--flip');
  var total = track.children.length;
  var current = 0;
  var busy = false;
  var timer = null;

  function step() {
    var card = track.children[0];
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card.offsetWidth + gap;
  }

  function base() {
    if (flip) return 0;
    var card = track.children[0];
    return viewport.clientWidth - card.offsetWidth - step();
  }

  function place(x, animate) {
    track.style.transition = animate ? 'transform .9s cubic-bezier(.22,.7,.2,1)' : 'none';
    track.style.transform = 'translate3d(' + x + 'px,0,0)';
  }

  function label() {
    if (count) count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
  }

  function next() {
    if (busy) return;
    busy = true;
    place(base() - step(), !reduceMotion);
    var done = function () {
      track.appendChild(track.children[0]);
      place(base(), false);
      current = (current + 1) % total;
      label();
      busy = false;
    };
    if (reduceMotion) done(); else setTimeout(done, 920);
  }

  function prev() {
    if (busy) return;
    busy = true;
    track.insertBefore(track.lastElementChild, track.children[0]);
    place(base() - step(), false);
    track.offsetWidth; // flush the jump before animating back
    place(base(), !reduceMotion);
    setTimeout(function () {
      current = (current - 1 + total) % total;
      label();
      busy = false;
    }, reduceMotion ? 0 : 920);
  }

  function restart() {
    if (reduceMotion) return;
    clearInterval(timer);
    timer = setInterval(next, 4200);
  }

  slider.querySelector('[data-next]').addEventListener('click', function () { next(); restart(); });
  slider.querySelector('[data-prev]').addEventListener('click', function () { prev(); restart(); });
  slider.addEventListener('mouseenter', function () { clearInterval(timer); });
  slider.addEventListener('mouseleave', restart);

  // Only run the autoplay while the slider is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) restart(); else clearInterval(timer); });
    }, { threshold: .3 }).observe(slider);
  }

  window.addEventListener('resize', function () { place(base(), false); });
  place(base(), false);
  label();
}

/* ---------- motion ---------- */

function wireMotion() {
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (reduceMotion || !gsap || !ST) return;

  gsap.registerPlugin(ST);
  document.documentElement.classList.add('anim');

  // Smooth scrolling, synced with ScrollTrigger.
  if (window.Lenis) {
    var lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -110 });
      });
    });
  }

  // Home hero: lines rise out of their masks, then the rest fades up.
  var hero = document.querySelector('.hero');
  if (hero) {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero__media img', { scale: 1.12, duration: 2.2, ease: 'power2.out' }, 0)
      .from('.hero__title .line > span', { yPercent: 110, duration: 1.1, stagger: .12 }, .2)
      .from('.hero .eyebrow', { y: 20, opacity: 0, duration: .8 }, .1)
      .from('.hero__sub', { y: 24, opacity: 0, duration: .9 }, .65)
      .from('.hero__actions > *', { y: 24, opacity: 0, duration: .8, stagger: .1 }, .8)
      .from('.hero__scroll', { opacity: 0, duration: .8 }, 1.2);
  }

  // Nav drops in.
  gsap.from('.nav', { y: -30, opacity: 0, duration: 1, ease: 'power3.out', delay: .15, clearProps: 'transform,opacity' });

  // Slow parallax on full-bleed photos.
  document.querySelectorAll('[data-parallax] img').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -8 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.closest('[data-parallax]'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // Reveal on scroll. Siblings inside [data-stagger] come in one after another.
  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    var group = el.parentElement && el.parentElement.hasAttribute('data-stagger');
    var index = group ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1.05, ease: 'power3.out', delay: index * .09,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  // Inner page heroes: title rises in.
  var phero = document.querySelector('.phero');
  if (phero) {
    gsap.from('.phero__inner > *', { y: 36, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, delay: .2 });
    var pimg = phero.querySelector('.phero__media img');
    if (pimg) gsap.from(pimg, { scale: 1.1, duration: 2, ease: 'power2.out' });
  }

  window.addEventListener('load', function () { ST.refresh(); });
}

/* ---------- map: Google Maps loads only after a click (no Google cookies before consent) ---------- */

function wireMap(box) {
  var btn = box.querySelector('[data-map-load]');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = box.getAttribute('data-map-src');
    f.title = box.getAttribute('data-map-title') || 'Mapa';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    box.replaceChildren(f);
  });
}

/* ---------- boot ---------- */

wireNav();
document.querySelectorAll('[data-map-src]').forEach(wireMap);
document.querySelectorAll('.slider').forEach(wireSlider);
wireMotion();
document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
