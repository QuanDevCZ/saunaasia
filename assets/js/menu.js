/* ============================================================
   Menu page — renders menu/menu.json in the website's style.
   menu.json is a copy of Desktop/Digital menu/data/menu.json, which
   stays the single source of truth: dish numbers, prices, allergens
   and categories all come from the data, nothing is hardcoded here.
   DOM is built with createElement/textContent only.
   ============================================================ */

'use strict';

(function () {
  var box = document.querySelector('.menu');
  var bar = document.querySelector('.mbar');
  var nav = document.querySelector('.mbar__nav');
  if (!box) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function price(value, currency) {
    return value + ' ' + (currency || 'kč');
  }

  function renderDish(dish, ui, currency) {
    var row = el('article', 'dish');
    row.dataset.number = dish.number;

    if (dish.image) {
      var media = el('div', 'dish__media');
      var img = el('img');
      img.src = 'menu/img/' + dish.image + '.webp';
      img.alt = dish.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 128;
      img.height = 108;
      // A missing photo drops the tile rather than showing a broken image.
      img.addEventListener('error', function () { media.remove(); row.classList.add('dish--nophoto'); });
      media.appendChild(img);
      row.appendChild(media);
    } else {
      row.classList.add('dish--nophoto');
    }

    var body = el('div', 'dish__body');
    var top = el('div', 'dish__top');

    var name = el('h3', 'dish__name');
    name.appendChild(el('span', 'dish__num', dish.number + '.'));
    name.appendChild(document.createTextNode(dish.name));
    if (dish.allergens && dish.allergens.length) {
      var alg = el('span', 'dish__alg', dish.allergens.join(','));
      alg.title = 'Alergeny: ' + dish.allergens.join(', ');
      name.appendChild(alg);
    }
    if (dish.spicy || dish.vegetarian) {
      var badges = el('span', 'dish__badges');
      if (dish.spicy) badges.appendChild(el('span', 'badge badge--spicy', ui.badgeSpicy));
      if (dish.vegetarian) badges.appendChild(el('span', 'badge badge--vege', ui.badgeVege));
      name.appendChild(badges);
    }
    top.appendChild(name);

    var hasVariants = dish.variants && dish.variants.length;
    if (!hasVariants) {
      top.appendChild(el('span', 'leader'));
      top.appendChild(el('span', 'dish__price', price(dish.price, currency)));
    }
    body.appendChild(top);

    if (dish.description) body.appendChild(el('p', 'dish__desc', dish.description));

    if (hasVariants) {
      var list = el('ul', 'variants');
      dish.variants.forEach(function (v) {
        var li = el('li');
        li.appendChild(el('span', null, v.label));
        li.appendChild(el('span', 'leader'));
        li.appendChild(el('b', null, price(v.price, v.currency || currency)));
        list.appendChild(li);
      });
      body.appendChild(list);
    }

    row.appendChild(body);
    return row;
  }

  function renderCategory(id, title, blurb) {
    var section = el('section', 'mcat');
    section.id = id;
    var head = el('div', 'mcat__head');
    head.appendChild(el('h2', 'mcat__title', title));
    if (blurb) head.appendChild(el('p', 'mcat__blurb', blurb));
    section.appendChild(head);
    return section;
  }

  function navLink(id, label) {
    var a = el('a', 'mbar__link', label);
    a.href = '#' + id;
    a.dataset.target = id;
    nav.appendChild(a);
  }

  function render(menu) {
    var ui = menu.ui;
    var currency = menu.restaurant.currency;
    box.textContent = '';
    nav.textContent = '';

    menu.categories.forEach(function (cat) {
      navLink(cat.id, cat.name);
      var section = renderCategory(cat.id, cat.name, cat.blurb);
      var list = el('div', 'mcat__list');
      cat.items.forEach(function (dish) { list.appendChild(renderDish(dish, ui, currency)); });
      section.appendChild(list);
      section.setAttribute('data-reveal', '');
      box.appendChild(section);
    });

    // Allergen legend.
    navLink('alergeny', ui.allergenNav);
    var legend = renderCategory('alergeny', ui.allergenTitle, ui.allergenNote);
    var grid = el('div', 'alg-grid');
    menu.allergens.forEach(function (row) {
      var item = el('div', 'alg');
      item.appendChild(el('span', 'alg__num', row[0]));
      var text = el('span', null, row[1]);
      if (row[2]) text.appendChild(el('span', 'alg__sub', row[2]));
      item.appendChild(text);
      grid.appendChild(item);
    });
    legend.appendChild(grid);
    box.appendChild(legend);

    if (ui.vatNote) box.appendChild(el('p', 'menu__note', ui.vatNote));
    box.appendChild(el('p', 'menu__note', 'Na složení a alergeny se můžete zeptat obsluhy.'));

    bar.hidden = false;
    wireSpy();
    wireLinks();
  }

  /* Highlight the chip of the category currently in view. */
  function wireSpy() {
    var links = Array.prototype.slice.call(nav.querySelectorAll('.mbar__link'));
    var sections = links.map(function (a) { return document.getElementById(a.dataset.target); });
    var ticking = false;

    function update() {
      ticking = false;
      var line = 200;
      var active = 0;
      sections.forEach(function (s, i) { if (s.getBoundingClientRect().top - line <= 0) active = i; });
      links.forEach(function (a, i) {
        var on = i === active;
        if (on === a.classList.contains('is-active')) return;
        a.classList.toggle('is-active', on);
        if (on) {
          a.setAttribute('aria-current', 'true');
          var l = a.offsetLeft, r = l + a.offsetWidth;
          if (l < nav.scrollLeft || r > nav.scrollLeft + nav.clientWidth) nav.scrollTo({ left: Math.max(0, l - 16), behavior: 'smooth' });
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* Chip clicks scroll smoothly (via Lenis when it runs). */
  function wireLinks() {
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('.mbar__link');
      if (!a) return;
      var target = document.getElementById(a.dataset.target);
      if (!target) return;
      e.preventDefault();
      if (window.__lenis) window.__lenis.scrollTo(target, { offset: -160 });
      else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + a.dataset.target);
    });
  }

  /* Sections are added after main.js ran its reveal pass, so animate them here. */
  function revealSections() {
    var gsap = window.gsap;
    if (!gsap || !document.documentElement.classList.contains('anim')) return;
    box.querySelectorAll('[data-reveal]').forEach(function (s) {
      gsap.to(s, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 90%', once: true } });
    });
    window.ScrollTrigger.refresh();
  }

  function jumpToHash() {
    var id = location.hash.slice(1);
    var target = id && document.getElementById(id);
    if (target) setTimeout(function () { window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 160); }, 60);
  }

  fetch('menu/menu.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (menu) {
      render(menu);
      revealSections();
      jumpToHash();
    })
    .catch(function (err) {
      console.error('Menu failed to load:', err);
      box.textContent = '';
      box.appendChild(el('p', 'menu__error', 'Menu se nepodařilo načíst. Zkuste stránku načíst znovu, nebo nám zavolejte.'));
    });
})();
