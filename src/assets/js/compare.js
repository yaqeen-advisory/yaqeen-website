/* Yaqeen: live cost comparison on the home page.
   All numbers come from src/_data/comparison.json (editable in the admin panel). */
(function () {
  'use strict';
  var root = document.querySelector('[data-cmp]');
  var dataEl = document.getElementById('cmp-data');
  if (!root || !dataEl) return;

  var data = JSON.parse(dataEl.textContent);
  var state = { market: data.defaultMarket, scope: data.defaultScope };
  var q = function (s) { return root.querySelector('[data-out="' + s + '"]'); };
  var el = {
    inTotal: q('in-total'), yqTotal: q('yq-total'), inBar: q('in-bar'), yqBar: q('yq-bar'),
    inLines: q('in-lines'), yqName: q('yq-name'), yqIncludes: q('yq-includes'),
    saveMonth: q('save-month'), saveYear: q('save-year'), savePct: q('save-pct'), source: q('source')
  };

  var springs = {};   // one spring per animated number or bar. A new target starts from what is on screen.
  function num(key, node, format) {
    return springs[key] || (springs[key] = YQ.spring({ value: 0, response: 0.45, damping: 1, precision: 0.5, onUpdate: function (v) { node.textContent = format(v); } }));
  }
  function bar(key, node) {
    return springs[key] || (springs[key] = YQ.spring({ value: 0, response: 0.7, damping: 1, precision: 0.001, onUpdate: function (v) { node.style.transform = 'scaleX(' + Math.max(0, v) + ')'; } }));
  }

  function money(v, mk) {
    return mk.symbol + new Intl.NumberFormat(mk.locale, { maximumFractionDigits: 0 }).format(Math.round(v));
  }

  var barTargets = { in: 0, yq: 0 }, started = false;
  // Content under the numbers is replaced with a short fade + 6px settle, so it never teleports.
  var swaps = [];
  function swapIn(nodes, first) {
    if (first || YQ.reduce || !nodes[0].animate) return;
    swaps.forEach(function (a) { a.cancel(); }); swaps = [];
    nodes.forEach(function (n, i) {
      swaps.push(n.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 30, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
    });
  }
  function render(first) {
    var mk = data.markets[state.market];
    var sc = mk.scopes[state.scope];
    var meta = data.scopes[state.scope];
    var tin = sc.inhouse.reduce(function (t, i) { return t + Number(i.amount); }, 0);
    var tyq = Number(sc.yaqeen);
    var save = Math.max(0, tin - tyq);
    var pct = tin ? Math.round(save / tin * 100) : 0;
    var max = Math.max(tin, tyq) || 1;
    var fmt = function (v) { return money(v, mk); };

    var go = function (key, node, to, f) { var sp = num(key, node, f); if (first) sp.set(to); else sp.to(to); };
    go('in', el.inTotal, tin, fmt);
    go('yq', el.yqTotal, tyq, fmt);
    go('sm', el.saveMonth, save, fmt);
    go('sy', el.saveYear, save * 12, fmt);
    go('sp', el.savePct, pct, function (v) { return String(Math.round(v)); });
    barTargets = { in: tin / max, yq: tyq / max };
    if (started) { bar('bi', el.inBar).to(barTargets.in); bar('by', el.yqBar).to(barTargets.yq, { response: 0.78 }); }

    swapIn([el.inLines, el.yqName, el.yqIncludes], first);
    el.inLines.textContent = '';
    sc.inhouse.forEach(function (l) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = l.label;
      var b = document.createElement('span'); b.textContent = money(l.amount, mk);
      li.appendChild(a); li.appendChild(b); el.inLines.appendChild(li);
    });

    el.yqName.textContent = meta.yaqeenName;
    el.yqIncludes.textContent = meta.yaqeenIncludes;

    el.source.textContent = '';
    var a = document.createElement('a');
    a.href = mk.source.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = mk.source.text;
    el.source.appendChild(a);
  }

  /* Segmented controls: the thumb is a pair of springs (position, width) that you can also drag.
     Track: the thumb follows the finger 1:1. Release: it settles on the nearest option, using the flick's speed. */
  var segs = root.querySelectorAll('[data-seg]');
  segs.forEach(function (seg) {
    var thumb = seg.querySelector('.seg__thumb');
    var btns = Array.prototype.slice.call(seg.querySelectorAll('button'));
    var sx = YQ.spring({ value: 0, response: 0.36, damping: 0.86, precision: 0.05, onUpdate: draw });
    var sw = YQ.spring({ value: 0, response: 0.36, damping: 0.9, precision: 0.05, onUpdate: draw });
    function draw() { thumb.style.width = sw.value + 'px'; thumb.style.transform = 'translate3d(' + sx.value + 'px,0,0)'; }
    function active() { return seg.querySelector('button[aria-pressed="true"]'); }
    function place(instant) {
      var on = active(); if (!on) return;
      if (instant) { sx.set(on.offsetLeft); sw.set(on.offsetWidth); } else { sx.to(on.offsetLeft); sw.to(on.offsetWidth); }
    }
    function choose(b) {
      if (b.getAttribute('aria-pressed') !== 'true') {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        state[seg.getAttribute('data-seg')] = b.getAttribute('data-value');
        render();
      }
    }
    seg.addEventListener('click', function (e) {
      if (seg._dragged) { seg._dragged = false; e.preventDefault(); return; }
      var b = e.target.closest('button'); if (!b) return;
      choose(b); place(false);
    });
    seg._place = place;

    var d = null, trk = YQ.tracker();
    seg.addEventListener('pointerdown', function (e) {
      if (d || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var on = active(); if (!on) return;
      d = { id: e.pointerId, x0: e.clientX, left0: sx.value, live: false };
    });
    seg.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x0;
      if (!d.live) {
        if (Math.abs(dx) < 6) return;                       // below 6px it is a tap, let the click through
        d.live = true; seg.classList.add('is-dragging'); seg.setPointerCapture(e.pointerId); sx.stop(); sw.stop(); trk.reset();
      }
      var min = btns[0].offsetLeft, last = btns[btns.length - 1], max = last.offsetLeft + last.offsetWidth - sw.value;
      var x = d.left0 + dx;
      if (x < min) x = min - YQ.rubber(min - x, 120, 0.5); else if (x > max) x = max + YQ.rubber(x - max, 120, 0.5);
      // width follows whichever option the thumb is mostly over
      var center = x + sw.value / 2, over = btns[0];
      btns.forEach(function (b) { if (center >= b.offsetLeft) over = b; });
      sw.to(over.offsetWidth, { response: 0.2 });
      sx.set(x); draw(); trk.push(x);
    });
    function end(e) {
      if (!d || e.pointerId !== d.id) return;
      var was = d; d = null;
      if (!was.live) return;
      seg.classList.remove('is-dragging'); seg._dragged = true;
      setTimeout(function () { seg._dragged = false; }, 0);
      var vel = trk.velocity();
      var center = sx.value + sw.value / 2 + YQ.project(vel, 0.99);   // where the flick would stop
      var pick = btns[0];
      btns.forEach(function (b) { if (center >= b.offsetLeft) pick = b; });
      choose(pick);
      sx.to(pick.offsetLeft, { velocity: vel, response: 0.38, damping: 0.8 });   // small bounce: the drag applied force
      sw.to(pick.offsetWidth);
    }
    seg.addEventListener('pointerup', end);
    seg.addEventListener('pointercancel', end);
    place(true);
  });
  function replaceAll() { segs.forEach(function (s) { s._place(true); }); }
  if ('ResizeObserver' in window) new ResizeObserver(replaceAll).observe(root);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(replaceAll);

  /* First paint: bars start empty and grow when the card scrolls into view (springs, so they never snap). */
  render(true);
  el.inBar.style.transform = 'scaleX(0)';
  el.yqBar.style.transform = 'scaleX(0)';
  function start() {
    if (started) return; started = true;
    bar('bi', el.inBar).set(0); bar('by', el.yqBar).set(0);
    bar('bi', el.inBar).to(barTargets.in, { response: 0.8 });
    bar('by', el.yqBar).to(barTargets.yq, { response: 0.95 });   // the Yaqeen bar lands a beat later: the lead
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { start(); o.disconnect(); } }, { threshold: 0.25 }).observe(root);
  } else { start(); }
})();
