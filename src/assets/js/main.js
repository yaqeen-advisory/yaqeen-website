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

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    var openMenu = function () {
      menu.hidden = false;
      void menu.offsetWidth; // let the browser register the start state
      menu.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('is-locked');
    };
    var closeMenu = function () {
      menu.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('is-locked');
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduceMotion ? 0 : 300);
    };
    menuBtn.addEventListener('click', function () { menu.classList.contains('is-open') ? closeMenu() : openMenu(); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu(); });
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (e) { if (e.matches) closeMenu(); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal, .speed__row');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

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
