/* Yaqeen: live cost comparison on the home page.
   All numbers come from src/_data/comparison.json (editable in the admin panel). */
(function () {
  'use strict';
  var root = document.querySelector('[data-cmp]');
  var dataEl = document.getElementById('cmp-data');
  if (!root || !dataEl) return;

  var data = JSON.parse(dataEl.textContent);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { market: data.defaultMarket, scope: data.defaultScope };
  var q = function (s) { return root.querySelector('[data-out="' + s + '"]'); };
  var el = {
    inTotal: q('in-total'), yqTotal: q('yq-total'), inBar: q('in-bar'), yqBar: q('yq-bar'),
    inLines: q('in-lines'), yqName: q('yq-name'), yqIncludes: q('yq-includes'),
    saveMonth: q('save-month'), saveYear: q('save-year'), savePct: q('save-pct'), source: q('source')
  };

  var cur = {};   // value currently on screen, per field (so a new animation starts from here)
  var raf = {};   // running animation, per field

  function money(v, mk) {
    return mk.symbol + new Intl.NumberFormat(mk.locale, { maximumFractionDigits: 0 }).format(Math.round(v));
  }

  // Count up/down. If the user clicks again mid-animation, we continue from the number on screen.
  function tween(key, node, to, format) {
    cancelAnimationFrame(raf[key]);
    var from = cur[key] == null ? to : cur[key];
    if (reduce || from === to) { cur[key] = to; node.textContent = format(to); return; }
    var t0 = performance.now(), dur = 650;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 4); // ease-out
      cur[key] = from + (to - from) * e;
      node.textContent = format(cur[key]);
      if (p < 1) raf[key] = requestAnimationFrame(step);
    })(t0);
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

    tween('in', el.inTotal, tin, fmt);
    tween('yq', el.yqTotal, tyq, fmt);
    tween('sm', el.saveMonth, save, fmt);
    tween('sy', el.saveYear, save * 12, fmt);
    tween('sp', el.savePct, pct, function (v) { return String(Math.round(v)); });

    el.inBar.style.transform = 'scaleX(' + (tin / max) + ')';
    el.yqBar.style.transform = 'scaleX(' + (tyq / max) + ')';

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

  /* Segmented controls with a sliding thumb */
  var segs = root.querySelectorAll('[data-seg]');
  function placeThumb(seg, animate) {
    var thumb = seg.querySelector('.seg__thumb');
    var on = seg.querySelector('button[aria-pressed="true"]');
    if (!thumb || !on) return;
    if (!animate) thumb.classList.add('is-init');
    thumb.style.width = on.offsetWidth + 'px';
    thumb.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    if (!animate) requestAnimationFrame(function () { requestAnimationFrame(function () { thumb.classList.remove('is-init'); }); });
  }
  segs.forEach(function (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.getAttribute('aria-pressed') === 'true') return;
      seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      state[seg.getAttribute('data-seg')] = b.getAttribute('data-value');
      placeThumb(seg, true);
      render();
    });
    placeThumb(seg, false);
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () { segs.forEach(function (s) { placeThumb(s, false); }); }).observe(root);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { segs.forEach(function (s) { placeThumb(s, false); }); });

  /* First paint: set bars from zero so they grow in once the card scrolls into view */
  el.inBar.style.transform = 'scaleX(0)';
  el.yqBar.style.transform = 'scaleX(0)';
  cur.in = null;
  render(true);
  var started = false;
  function start() {
    if (started) return; started = true;
    var mk = data.markets[state.market], sc = mk.scopes[state.scope];
    var tin = sc.inhouse.reduce(function (t, i) { return t + Number(i.amount); }, 0), tyq = Number(sc.yaqeen), max = Math.max(tin, tyq);
    el.inBar.style.transform = 'scaleX(' + (tin / max) + ')';
    el.yqBar.style.transform = 'scaleX(' + (tyq / max) + ')';
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { start(); o.disconnect(); } }, { threshold: 0.25 }).observe(root);
  } else { start(); }
})();
