/* Yaqeen: reveals, swipe-carousel dots, spring accordions. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Swipe carousels (phones). Scrolling is native scroll-snap; we only draw the dots. ---------- */
  document.querySelectorAll('.bento, .journey').forEach(function (list) {
    var kids = list.children; if (kids.length < 2) return;
    list.classList.add('snap');
    var dots = document.createElement('div'); dots.className = 'snap-dots'; dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < kids.length; i++) dots.appendChild(document.createElement('i'));
    list.parentNode.insertBefore(dots, list.nextSibling);
    var on = -1, tick = 0;
    function sync() {
      tick = 0;
      var max = list.scrollWidth - list.clientWidth;
      var best = max > 0 ? Math.round(list.scrollLeft / max * (kids.length - 1)) : 0;
      if (best !== on) { if (on >= 0) dots.children[on].classList.remove('is-on'); dots.children[best].classList.add('is-on'); on = best; }
    }
    list.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(sync); }, { passive: true });
    sync();
  });

  /* ---------- Reveal on scroll ----------
     One entrance per container: a card reveals, its content is already there.
     Items entering together get a stagger whose gaps shrink (a wave, not a metronome), capped near 300ms.
     The first item travels furthest (lead), the rest travel less (support). Items with their own --d keep it. */
  var els = document.querySelectorAll('.reveal, .speed__row');
  function gap(i) { return 0.34 * (1 - Math.pow(0.78, i)); }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      var i = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        if (!t.style.getPropertyValue('--d')) { t.style.setProperty('--d', gap(i).toFixed(3) + 's'); t.style.setProperty('--rise', i ? '12px' : '20px'); }
        i++; t.classList.add('is-in'); io.unobserve(t);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- FAQ: spring height. Tap again mid-motion and it reverses from where it is, keeping its speed. ---------- */
  document.querySelectorAll('.faq__item').forEach(function (item) {
    var sum = item.querySelector('summary'), ans = item.querySelector('.faq__a'), icon = sum.querySelector('.icon');
    if (!window.YQ || !ans) return;
    var full = 0, goingOpen = item.open;
    var sp = YQ.spring({ value: item.open ? 1 : 0, response: 0.38, damping: 1, precision: 0.002, onUpdate: function (p) {
      var c = Math.max(0, Math.min(1, p));
      ans.style.height = (full * Math.max(0, p)) + 'px';
      ans.style.opacity = Math.min(1, c * 1.4);
      icon.style.transform = 'rotate(' + (45 * c) + 'deg)';
    }, onRest: function (p) {
      if (p <= 0.001) { item.open = false; ans.style.height = ''; ans.style.opacity = ''; }
      else { ans.style.height = 'auto'; ans.style.opacity = ''; }
    } });
    if (item.open) icon.style.transform = 'rotate(45deg)';
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (YQ.reduce) { item.open = !item.open; icon.style.transform = item.open ? 'rotate(45deg)' : ''; return; }
      if (!goingOpen) {
        item.open = true; goingOpen = true;
        var h = ans.style.height; ans.style.height = 'auto'; full = ans.scrollHeight; ans.style.height = h || '0px';
        sp.to(1, { response: 0.38, damping: 1 });
      } else {
        goingOpen = false;
        if (sp.value >= 0.999) { full = ans.scrollHeight; }
        sp.to(0, { response: 0.32, damping: 1 });
      }
    });
  });
})();
