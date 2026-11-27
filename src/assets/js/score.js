/* Yaqeen: Finance Health Check ("Certainty Score"). Runs in the browser. Nothing is sent anywhere. */
(function () {
  'use strict';
  var root = document.querySelector('[data-quiz]');
  if (!root) return;
  var card = root.querySelector('[data-card]');
  var bar = root.querySelector('.quiz__progress i');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Edit the questions here. "fix" is shown when the answer is not "Yes".
  var Q = [
    { q: 'Are your books updated at least once a week?', fix: 'Update your books weekly. Late entries hide errors and make tax time painful.' },
    { q: 'Do you know last month\'s profit by the 10th of this month?', fix: 'Close each month within 7 to 10 days, so you see profit while it still matters.' },
    { q: 'Is every bank and card account reconciled each month?', fix: 'Reconcile bank and card accounts monthly. It is the fastest way to catch mistakes and fraud.' },
    { q: 'Do you have a budget or target to compare your results against?', fix: 'Set a simple monthly budget. Without a target, you cannot tell if a month was good or bad.' },
    { q: 'Are your tax filings (GST or VAT, TDS, advance tax) always on time?', fix: 'Put every tax deadline in one calendar with reminders. Late filing costs penalties and interest.' },
    { q: 'Do you track cash flow for the next three months?', fix: 'Build a 13-week cash forecast. Profitable businesses still fail when cash runs out.' },
    { q: 'Does someone other than the person who pays bills check them?', fix: 'Separate who approves and who pays. This single rule prevents most internal fraud.' },
    { q: 'Could a bank or auditor see clean records within a week?', fix: 'Organise documents so each entry has a bill, invoice or contract behind it.' }
  ];
  var OPTS = [['Yes, always', 2], ['Sometimes', 1], ['No', 0]];
  var answers = [], i = 0;

  function setBar(n) { bar.style.transform = 'scaleX(' + (n / Q.length) + ')'; }

  function ask() {
    setBar(i);
    card.textContent = '';
    var n = document.createElement('p'); n.className = 'quiz__n'; n.textContent = 'Question ' + (i + 1) + ' of ' + Q.length;
    var h = document.createElement('h2'); h.className = 'quiz__q'; h.textContent = Q[i].q; h.tabIndex = -1;
    var box = document.createElement('div'); box.className = 'quiz__opts';
    OPTS.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o[0];
      b.addEventListener('click', function () { answers[i] = o[1]; i++; i < Q.length ? ask() : finish(); });
      box.appendChild(b);
    });
    card.appendChild(n); card.appendChild(h); card.appendChild(box);
    h.focus({ preventScroll: true });
  }

  function finish() {
    setBar(Q.length);
    var total = answers.reduce(function (t, a) { return t + a; }, 0);
    var score = Math.round(total / (Q.length * 2) * 100);
    var band = score >= 75 ? ['Strong', 'Your basics are in good shape. Focus on forecasting and growth.']
      : score >= 45 ? ['Getting there', 'You have a base. A few gaps could cost you money or time.']
      : ['Needs attention', 'Your numbers are hard to trust right now. The good news: this is fixable.'];
    var fixes = Q.map(function (x, k) { return { fix: x.fix, a: answers[k], k: k }; })
      .filter(function (x) { return x.a < 2; })
      .sort(function (x, y) { return x.a - y.a || x.k - y.k; })
      .slice(0, 3);

    card.textContent = '';
    var wrap = document.createElement('div'); wrap.className = 'score';
    wrap.innerHTML =
      '<p class="quiz__n">Your Certainty Score</p>' +
      '<div class="score__ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52"/></svg><b></b></div>' +
      '<div><h2 class="quiz__q"></h2><p class="muted" style="margin-top:8px"></p></div>';
    wrap.querySelector('h2').textContent = band[0];
    wrap.querySelector('p.muted').textContent = band[1];
    var num = wrap.querySelector('b'); num.textContent = '0';
    card.appendChild(wrap);

    if (fixes.length) {
      var t = document.createElement('p'); t.className = 'quiz__n'; t.textContent = 'Fix these first';
      var ul = document.createElement('ul');
      fixes.forEach(function (f) { var li = document.createElement('li'); li.textContent = f.fix; ul.appendChild(li); });
      wrap.appendChild(t); wrap.appendChild(ul);
    }
    var row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px';
    var cta = document.createElement('a'); cta.className = 'btn btn--primary btn--lg'; cta.href = '/contact/?topic=accounting&score=' + score; cta.textContent = 'Talk to us about fixing this';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'btn btn--ghost btn--lg'; again.textContent = 'Retake';
    again.addEventListener('click', function () { answers = []; i = 0; ask(); });
    row.appendChild(cta); row.appendChild(again); wrap.appendChild(row);

    // animate the ring and the number
    var fg = wrap.querySelector('.fg'), C = 326.7;
    requestAnimationFrame(function () { fg.style.strokeDashoffset = String(C * (1 - score / 100)); });
    if (reduce) { num.textContent = score; }
    else {
      var t0 = performance.now();
      (function step(now) {
        var p = Math.min(1, (now - t0) / 1100);
        num.textContent = Math.round(score * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }
    if (typeof window.gtag === 'function') window.gtag('event', 'finance_health_check_complete', { score: score });
    card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }

  ask();
})();
