/* Yaqeen: free calculators (break-even & payback, GST/VAT). Everything runs in the browser. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function pressed(group, btn) {
    $$('button', group).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
  }
  function num(id) { var v = parseFloat($('#' + id).value); return isFinite(v) ? v : 0; }

  /* ================= Break-even & payback ================= */
  var be = $('[data-tool="breakeven"]');
  if (be) {
    var cur = { sym: '₹', loc: 'en-IN' };
    var money = function (v) { return cur.sym + new Intl.NumberFormat(cur.loc, { maximumFractionDigits: 0 }).format(Math.round(v)); };
    var out = function (k) { return $('[data-o="' + k + '"]', be); };
    var set = function (k, t) { out(k).textContent = t; };
    var dash = function () { ['units', 'perday', 'cm', 'sales', 'mos', 'profit', 'payback'].forEach(function (k) { set(k, '-'); }); };

    var calc = function () {
      var price = num('price'), vc = num('vc'), fc = num('fc'), inv = num('inv'), units = num('units');
      var cm = price - vc;
      if (cm <= 0) {
        dash(); set('cm', money(cm));
        set('verdict', 'Your selling price must be higher than your variable cost per unit. Otherwise every sale adds to your loss.');
        return;
      }
      var beUnits = Math.ceil(fc / cm);
      set('units', new Intl.NumberFormat(cur.loc).format(beUnits));
      set('perday', Math.ceil(beUnits / 30));
      set('cm', money(cm));
      set('sales', money(beUnits * price));
      if (units > 0) {
        var mos = (units - beUnits) / units;
        set('mos', mos >= 0 ? Math.round(mos * 100) + '%' : 'Below break-even');
        var profit = units * cm - fc;
        set('profit', money(profit));
        if (profit > 0 && inv > 0) {
          var m = inv / profit;
          set('payback', m < 24 ? m.toFixed(1) + ' months' : (m / 12).toFixed(1) + ' years');
        } else { set('payback', profit > 0 ? 'No investment entered' : 'Not reached'); }
        if (profit < 0) set('verdict', 'At ' + units + ' units a month you lose ' + money(-profit) + ' a month. You need ' + new Intl.NumberFormat(cur.loc).format(beUnits) + ' units to break even.');
        else if (profit === 0) set('verdict', 'At ' + units + ' units a month you break even exactly. Any extra sale is profit.');
        else set('verdict', 'At ' + units + ' units a month you earn ' + money(profit) + ' a month' + (inv > 0 ? '. Your investment comes back in about ' + out('payback').textContent + '.' : '.'));
      } else {
        set('mos', '-'); set('profit', '-'); set('payback', '-');
        set('verdict', 'You need ' + new Intl.NumberFormat(cur.loc).format(beUnits) + ' units a month to cover your costs. Add your expected sales to see profit and payback.');
      }
    };
    be.addEventListener('input', calc);
    $('[data-currency]', be).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pressed(e.currentTarget, b);
      cur.sym = b.getAttribute('data-v'); cur.loc = b.getAttribute('data-l');
      $$('[data-sym]', be).forEach(function (s) { s.textContent = cur.sym.trim(); });
      $$('.money-field', be).forEach(function (f) { f.classList.toggle('is-code', cur.sym.trim().length > 1); });
      calc();
    });
    calc();
  }

  /* ================= GST / VAT ================= */
  var tx = $('[data-tool="tax"]');
  if (tx) {
    var MK = {
      in: { sym: '₹', loc: 'en-IN', name: 'GST', rates: [0, 5, 18, 40], def: 18, custom: true, split: true, note: 'India GST slabs are 5%, 18% and 40%, plus nil-rated items. Special rates exist for some goods. Check the rate for your item.' },
      sa: { sym: 'SAR ', loc: 'en-US', name: 'VAT', rates: [15], def: 15, custom: false, split: false, note: 'Saudi VAT is 15%. Some supplies are zero-rated or exempt.' },
      ae: { sym: 'AED ', loc: 'en-US', name: 'VAT', rates: [5], def: 5, custom: false, split: false, note: 'UAE VAT is 5%. Some supplies are zero-rated or exempt.' }
    };
    var st = { m: 'in', rate: 18, mode: 'add', isCustom: false };
    var o = function (k) { return $('[data-o="' + k + '"]', tx); };
    var fmt = function (v) { return MK[st.m].sym + new Intl.NumberFormat(MK[st.m].loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v); };
    var ratesBox = $('[data-rates]', tx), customWrap = $('[data-custom-wrap]', tx);

    var buildRates = function () {
      var mk = MK[st.m];
      ratesBox.textContent = '';
      mk.rates.forEach(function (r) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = r + '%'; b.setAttribute('data-r', r);
        b.setAttribute('aria-pressed', (!st.isCustom && r === st.rate) ? 'true' : 'false');
        ratesBox.appendChild(b);
      });
      if (mk.custom) {
        var c = document.createElement('button');
        c.type = 'button'; c.textContent = 'Custom'; c.setAttribute('data-r', 'custom');
        c.setAttribute('aria-pressed', st.isCustom ? 'true' : 'false');
        ratesBox.appendChild(c);
      }
      customWrap.hidden = !st.isCustom;
    };

    var calcTax = function () {
      var mk = MK[st.m];
      var r = st.isCustom ? num('custom') : st.rate;
      var amt = num('amt');
      var net, tax, gross;
      if (st.mode === 'add') { net = amt; tax = net * r / 100; gross = net + tax; }
      else { gross = amt; net = gross / (1 + r / 100); tax = gross - net; }
      o('label').textContent = st.mode === 'add' ? 'Total with tax' : 'Amount before tax';
      o('gross').textContent = fmt(st.mode === 'add' ? gross : net);
      o('net').textContent = fmt(st.mode === 'add' ? net : gross);
      tx.querySelector('[data-o="net"]').previousElementSibling.textContent = st.mode === 'add' ? 'Amount before tax' : 'Amount with tax';
      o('taxlabel').textContent = mk.name + ' at ' + (Math.round(r * 100) / 100) + '%';
      o('tax').textContent = fmt(tax);
      var split = $('[data-split]', tx);
      split.hidden = !mk.split;
      if (mk.split) { o('cgst').textContent = fmt(tax / 2); o('sgst').textContent = fmt(tax / 2); o('igst').textContent = fmt(tax); }
      o('note').textContent = mk.note;
    };

    var syncInputs = function () {
      $$('[data-sym]', tx).forEach(function (s) { s.textContent = MK[st.m].sym.trim(); });
      $$('[data-money]', tx).forEach(function (f) { f.classList.toggle('is-code', MK[st.m].sym.trim().length > 1); });
      $('[data-amt-label]', tx).textContent = st.mode === 'add' ? 'Amount before tax' : 'Amount including tax';
    };

    $('[data-market]', tx).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pressed(e.currentTarget, b);
      st.m = b.getAttribute('data-m'); st.rate = MK[st.m].def; st.isCustom = false;
      buildRates(); syncInputs(); calcTax();
    });
    ratesBox.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pressed(ratesBox, b);
      var r = b.getAttribute('data-r');
      if (r === 'custom') { st.isCustom = true; } else { st.isCustom = false; st.rate = parseFloat(r); }
      customWrap.hidden = !st.isCustom;
      calcTax();
    });
    $('[data-mode]', tx).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pressed(e.currentTarget, b); st.mode = b.getAttribute('data-v'); syncInputs(); calcTax();
    });
    tx.addEventListener('input', calcTax);
    buildRates(); syncInputs(); calcTax();
  }
})();
