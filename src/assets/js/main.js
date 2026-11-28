/* Yaqeen: site-wide behaviour. Plain JavaScript, no libraries. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: shadow on scroll ---------- */
  var header = document.getElementById('site-header');
  function onScroll() { header && header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Desktop dropdown ---------- */
  var dd = document.querySelector('.nav-dd');
  if (dd) {
    var ddBtn = dd.querySelector('.nav-dd__btn');
    var closeTimer;
    var setDD = function (open) {
      dd.classList.toggle('is-open', open);
      ddBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    ddBtn.addEventListener('click', function () { setDD(!dd.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDD(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setDD(false); ddBtn.focus(); } });
    if (window.matchMedia('(hover: hover)').matches) {
      dd.addEventListener('mouseenter', function () { clearTimeout(closeTimer); setDD(true); });
      dd.addEventListener('mouseleave', function () { closeTimer = setTimeout(function () { setDD(false); }, 160); });
    }
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) setDD(false); });
  }

  /* Mobile menu sheet, reveals, FAQ and carousels live in sheet.js and ui.js (they use the spring engine in motion.js). */

  /* ---------- Forms (send without leaving the page) ---------- */
  document.querySelectorAll('form[data-ajax-form]').forEach(function (form) {
    var status = form.querySelector('[data-status]');
    var btn = form.querySelector('button[type="submit"]');
    var show = function (ok, msg) {
      status.className = 'form__status ' + (ok ? 'is-ok' : 'is-err');
      status.textContent = msg;
      status.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var file = form.querySelector('input[type="file"]');
      if (file && file.files[0] && file.files[0].size > 5 * 1024 * 1024) {
        show(false, 'That file is over 5 MB. Please send a smaller CV.');
        return;
      }
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending...';
      var fd = new FormData(form);
      var hasFile = !!file;
      fetch('/', {
        method: 'POST',
        body: hasFile ? fd : new URLSearchParams(fd),
        headers: hasFile ? undefined : { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).then(function (res) {
        if (!res.ok) throw new Error('bad response');
        show(true, 'Thank you. We have your details and will reply within one working day.');
        if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_name: form.getAttribute('name') });
        form.reset();
      }).catch(function () {
        show(false, 'Sorry, that did not send. Please try again, or use WhatsApp or email.');
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  });

  /* ---------- Contact form: pre-fill from links (?topic=...&score=...) ---------- */
  var contact = document.querySelector('form[name="contact"]');
  if (contact) {
    var q = new URLSearchParams(location.search);
    var topic = q.get('topic'), score = q.get('score');
    var sel = contact.querySelector('select[name="topic"]');
    if (topic && sel && sel.querySelector('option[value="' + topic + '"]')) sel.value = topic;
    var msg = contact.querySelector('textarea[name="message"]');
    if (score && msg && /^\d{1,3}$/.test(score)) msg.value = 'My Finance Health Check score is ' + score + '/100. I would like to talk about improving it.';
  }

  /* ---------- Copy link button (articles) ---------- */
  document.querySelectorAll('[data-copy-link]').forEach(function (b) {
    b.addEventListener('click', function () {
      var label = b.querySelector('span');
      var done = function () { label.textContent = 'Copied'; setTimeout(function () { label.textContent = 'Copy link'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done);
    });
  });
})();
