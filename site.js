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
      { rootMargin: '-88px 0px -62% 0px', threshold: 0 }
    );

    targets.forEach(function (section) { observer.observe(section); });
  }
})();
