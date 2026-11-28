/* Yaqeen: topic filter on the Insights page. Without JavaScript, all posts simply show. */
(function () {
  'use strict';
  var bar = document.querySelector('[data-filters]');
  var grid = document.querySelector('[data-posts]');
  if (!bar || !grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.post-card'));
  var empty = document.querySelector('[data-empty]');

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var cat = b.getAttribute('data-cat');
    bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var shown = 0;
    cards.forEach(function (c) {
      var match = cat === 'all' || c.getAttribute('data-cat') === cat;
      c.hidden = !match;
      c.classList.remove('post-card--featured');
      if (match) shown++;
    });
    if (cat === 'all' && cards[0]) cards[0].classList.add('post-card--featured');
    if (empty) empty.hidden = shown !== 0;
  });
})();
