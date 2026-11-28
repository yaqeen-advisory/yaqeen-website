/* Yaqeen: mobile menu as a draggable bottom sheet.
   Track phase: the panel follows the finger 1:1 (transform written directly, no state, no easing).
   Release phase: a spring seeded with the finger's velocity. Dismiss on distance OR a quick flick.
   Scrim opacity is derived from the same number as the panel position, so they can never drift apart.
   Enters from the bottom and leaves through the bottom, so swiping down feels like the reverse of opening. */
(function () {
  'use strict';
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  if (!window.YQ) { btn.addEventListener('click', function () { menu.hidden = !menu.hidden; }); return; }

  var panel = menu.querySelector('[data-sheet-panel]');
  var scrim = menu.querySelector('.sheet__scrim');
  var grab = menu.querySelector('[data-sheet-grab]');
  var body = menu.querySelector('.sheet__body');
  var open = false, H = 600;

  function paint(v) {
    panel.style.transform = 'translate3d(0,' + v + 'px,0)';
    scrim.style.opacity = Math.max(0, Math.min(1, 1 - v / H));
  }
  var y = YQ.spring({ value: 0, response: 0.42, damping: 1, precision: 0.2, onUpdate: paint, onRest: function (v) {
    if (!open && v >= H - 1) { menu.hidden = true; document.body.classList.remove('is-locked'); }
  } });
  function measure() { H = panel.offsetHeight || 600; }

  function openMenu() {
    menu.hidden = false; measure();
    y.set(H);
    document.body.classList.add('is-locked');
    open = true;
    btn.setAttribute('aria-expanded', 'true');
    y.to(0, { response: 0.42, damping: 1 });          // button-initiated: no bounce, no force was applied
    var first = menu.querySelector('.mobile-menu__list a');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 40);
  }
  function closeMenu(velocity, viaDrag) {
    if (!open) return;
    open = false; measure();
    btn.setAttribute('aria-expanded', 'false');
    // Exits are simultaneous and shorter than the entrance. After a drag, the sheet keeps the finger's speed.
    y.to(H, { response: viaDrag ? 0.34 : 0.3, damping: 1, velocity: viaDrag ? velocity : 0 });
    btn.focus({ preventScroll: true });
  }

  btn.addEventListener('click', function () { open ? closeMenu() : openMenu(); });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('[data-sheet-close]') || e.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') closeMenu();
    if (e.key === 'Tab') {                                   // keep focus inside the sheet
      var f = menu.querySelectorAll('a, button');
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', function (e) {
    if (e.matches && open) { open = false; y.set(H); menu.hidden = true; document.body.classList.remove('is-locked'); btn.setAttribute('aria-expanded', 'false'); }
  });

  var trk = YQ.tracker();
  function settle(vel) {
    // Dismiss on distance OR velocity, so a short flick is enough.
    if (vel > 500 || y.value > H * 0.4) closeMenu(vel, true);
    else y.to(0, { response: 0.4, damping: 0.8, velocity: vel });   // snap back is quick, with a small bounce (a drag applied force)
  }

  /* Handle and title bar: pointer events, pointer capture, one finger only. */
  var drag = null;
  grab.addEventListener('pointerdown', function (e) {
    if (drag || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('.sheet__close')) return;
    drag = { id: e.pointerId, y0: e.clientY, v0: y.value };
    grab.setPointerCapture(e.pointerId);
    y.stop(); trk.reset(); measure();                         // catch the sheet if it is still moving
  });
  grab.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var v = drag.v0 + (e.clientY - drag.y0);
    if (v < 0) v = -YQ.rubber(-v, H, 0.4);                    // dragging up past "open": friction, not a wall
    y.set(v); trk.push(v);
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null; settle(trk.velocity());
  }
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);

  /* The list: scrolls normally. When it is at the top and you pull down, the sheet takes over. */
  var ts = null;
  body.addEventListener('touchstart', function (e) {
    ts = e.touches.length === 1 ? { y0: e.touches[0].clientY, v0: 0, on: false } : null; trk.reset();
  }, { passive: true });
  body.addEventListener('touchmove', function (e) {
    if (!ts) return;
    var dy = e.touches[0].clientY - ts.y0;
    if (!ts.on) {
      if (body.scrollTop > 0 || dy < 8) return;
      ts.on = true; y.stop(); measure(); ts.y0 = e.touches[0].clientY; ts.v0 = y.value; dy = 0;
    }
    if (e.cancelable) e.preventDefault();
    var v = ts.v0 + dy; if (v < 0) v = 0;
    y.set(v); trk.push(v);
  }, { passive: false });
  function tEnd() { if (ts && ts.on) settle(trk.velocity()); ts = null; }
  body.addEventListener('touchend', tEnd);
  body.addEventListener('touchcancel', tEnd);
})();
