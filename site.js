/* NovaBus — comportements du site public.
 *
 * Progressif : chaque page reste entièrement lisible et navigable sans ce
 * fichier. Aucune dépendance externe. Source unique, comme site.css.
 */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');

  /* Ombre de l'en-tête et bouton « haut de page » au défilement. */
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  }

  if (header || toTop) {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* Menu compact (< 768 px). Le panneau est masqué par CSS tant qu'il ne porte
     pas .is-open : sans ce script il reste fermé, et les mêmes liens restent
     accessibles dans le pied de page. */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', function (event) {
      event.stopPropagation();
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    /* Suivre un lien ferme le panneau : sur une ancre interne la page ne change
       pas, il resterait ouvert par-dessus la section visée. */
    nav.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', function (event) {
      if (!nav.contains(event.target)) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    /* Au-dessus de 768 px le panneau redevient une barre horizontale : laisser
       aria-expanded à « true » y décrirait un état qui n'existe plus. */
    var wide = window.matchMedia('(min-width: 768px)');
    var onWidthChange = function () { if (wide.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWidthChange);
    else if (wide.addListener) wide.addListener(onWidthChange);
  }

  /* Sommaire : met en évidence la section en cours de lecture. */
  var list = document.querySelector('.toc-list');
  var links = list
    ? Array.prototype.slice.call(list.querySelectorAll('a[href^="#"]'))
    : [];

  if (links.length && 'IntersectionObserver' in window) {
    var targets = [];
    var visible = Object.create(null);

    links.forEach(function (link) {
      var section = document.getElementById(link.getAttribute('href').slice(1));
      if (section) targets.push(section);
    });

    function highlight() {
      var current = null;
      for (var i = 0; i < targets.length; i++) {
        if (visible[targets[i].id]) { current = targets[i].id; break; }
      }

      var active = null;
      links.forEach(function (link) {
        if (current && link.getAttribute('href') === '#' + current) {
          link.setAttribute('aria-current', 'true');
          active = link;
        } else {
          link.removeAttribute('aria-current');
        }
      });

      /* En mobile le sommaire est une rangée défilante : garder la puce en vue. */
      if (active && window.innerWidth < 1024 && active.scrollIntoView) {
        active.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });
        highlight();
      },
      /* Marge haute calée sur l'en-tête réel : il mesure 68 px en desktop et
         60 px sous 768 px, une valeur figée décalerait la surbrillance. */
      { rootMargin: '-' + ((header ? header.offsetHeight : 68) + 20) + 'px 0px -62% 0px',
        threshold: 0 }
    );

    targets.forEach(function (section) { observer.observe(section); });
  }
})();
