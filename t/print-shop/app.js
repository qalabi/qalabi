(function () {
  'use strict';

  var PRODUCTS = [
    { id: 'cards', name: 'بطاقات عمل', base: 1.1, days: 3, min: 100, max: 5000, step: 50,
      sizes: [{ n: '9 × 5 سم', m: 1, a: 9 / 5 }, { n: '9 × 5 سم مطوية', m: 1.25, a: 9 / 5 }, { n: '5 × 5 سم', m: 0.85, a: 1 }],
      papers: [{ n: '٣٠٠ جرام', m: 1 }, { n: '٣٥٠ جرام كوشيه', m: 1.15 }, { n: 'كرتون', m: 1.3 }] },
    { id: 'poster', name: 'بوستر', base: 14, days: 2, min: 1, max: 200, step: 1,
      sizes: [{ n: 'A3', m: 1, a: 1.414 }, { n: 'A2', m: 1.8, a: 1.414 }, { n: 'A1', m: 3.2, a: 1.414 }],
      papers: [{ n: 'ورق مصقول', m: 1 }, { n: 'ورق فوتو', m: 1.3 }] },
    { id: 'sticker', name: 'ستيكر', base: 1.9, days: 4, min: 100, max: 5000, step: 50,
      sizes: [{ n: '5 × 5 سم', m: 1, a: 1 }, { n: '7 × 7 سم', m: 1.4, a: 1 }, { n: 'دائري ٦ سم', m: 1.2, a: 1 }],
      papers: [{ n: 'لامع', m: 1 }, { n: 'مطفي', m: 1.1 }, { n: 'شفاف', m: 1.25 }] },
    { id: 'flyer', name: 'فلاير', base: 0.7, days: 2, min: 250, max: 10000, step: 250,
      sizes: [{ n: 'A5', m: 1, a: 1.414 }, { n: 'A4', m: 1.7, a: 1.414 }],
      papers: [{ n: '١٣٠ جرام', m: 1 }, { n: '١٧٠ جرام', m: 1.2 }] }
  ];

  var FINISH = [
    { id: 'cut', n: 'قص خاص', add: 0.15, days: 1 },
    { id: 'gloss', n: 'سلوفان', add: 0.2, days: 0 },
    { id: 'die', n: 'قص بالطبة', add: 0.35, days: 1 }
  ];

  var TIERS = [
    { label: '100 – 249', max: 249, mult: 1 },
    { label: '250 – 499', max: 499, mult: 0.9 },
    { label: '500 – 999', max: 999, mult: 0.8 },
    { label: '1,000 – 1,999', max: 1999, mult: 0.72 },
    { label: '2,000 وأكتر', max: Infinity, mult: 0.65 }
  ];

  var RATES = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };

  var state = { type: 0, size: 0, paper: 0, qty: 100, fin: {}, cur: 'USD' };

  var $ = function (id) { return document.getElementById(id); };

  function prod() { return PRODUCTS[state.type]; }
  function tier() {
    for (var i = 0; i < TIERS.length; i++) if (state.qty <= TIERS[i].max) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }
  function finAdd() {
    var s = 0;
    FINISH.forEach(function (f) { if (state.fin[f.id]) s += f.add; });
    return s;
  }
  function finDays() {
    var d = 0;
    FINISH.forEach(function (f) { if (state.fin[f.id]) d += f.days; });
    return d;
  }
  function unitPrice(t) {
    var p = prod();
    var base = p.base * p.sizes[state.size].m * p.papers[state.paper].m + finAdd();
    return base * (t || tier()).mult;
  }
  function total() { return unitPrice() * state.qty; }

  function money(v, dec) {
    var x = v * RATES[state.cur];
    var s = x.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return SYM[state.cur] + s;
  }

  function clampQty() {
    var p = prod();
    if (state.qty < p.min) state.qty = p.min;
    if (state.qty > p.max) state.qty = p.max;
    var q = $('qty');
    q.min = String(p.min); q.max = String(p.max); q.step = String(p.step); q.value = String(state.qty);
    var ticks = [p.min];
    for (var i = 1; i < 4; i++) ticks.push(Math.round((p.min + (p.max - p.min) * i / 4) / p.step) * p.step);
    ticks.push(p.max);
    $('ticks').innerHTML = ticks.map(function (x) { return '<span>' + x.toLocaleString('en-US') + '</span>'; }).join('');
  }

  function renderTypes() {
    $('types').innerHTML = PRODUCTS.map(function (p, i) {
      return '<button type="button" data-t="' + i + '"' + (i === state.type ? ' class="on"' : '') + '>' + p.name + '</button>';
    }).join('');
  }

  function renderSelects() {
    var p = prod();
    $('size').innerHTML = p.sizes.map(function (s, i) {
      return '<option value="' + i + '"' + (i === state.size ? ' selected' : '') + '>' + s.n + '</option>';
    }).join('');
    $('paper').innerHTML = p.papers.map(function (s, i) {
      return '<option value="' + i + '"' + (i === state.paper ? ' selected' : '') + '>' + s.n + '</option>';
    }).join('');
  }

  function renderFin() {
    $('fin').innerHTML = FINISH.map(function (f) {
      return '<label><input type="checkbox" data-f="' + f.id + '"' + (state.fin[f.id] ? ' checked' : '') + '>' + f.n + '</label>';
    }).join('');
  }

  function renderDocket() {
    var p = prod();
    var t = tier();
    var names = FINISH.filter(function (f) { return state.fin[f.id]; }).map(function (f) { return f.n; });
    $('dType').textContent = p.name;
    $('preview').style.aspectRatio = String(p.sizes[state.size].a);
    $('previewLbl').textContent = p.sizes[state.size].n;
    $('dSize').textContent = p.sizes[state.size].n;
    $('dPaper').textContent = p.papers[state.paper].n;
    $('dQty').textContent = state.qty.toLocaleString('en-US');
    $('dFin').textContent = names.length ? names.join(' + ') : 'بدون';
    $('dDays').textContent = (p.days + finDays()) + ' أيام عمل';
    $('pUnit').textContent = money(unitPrice(), 2);
    $('pDisc').textContent = t.mult === 1 ? 'بدون خصم' : Math.round((1 - t.mult) * 100) + '%';
    $('pTotal').textContent = money(total(), 0);
    $('qtyOut').textContent = state.qty.toLocaleString('en-US');
    var echo = p.name + ' · ' + p.sizes[state.size].n + ' · ' + p.papers[state.paper].n + ' · ' +
      state.qty.toLocaleString('en-US') + ' نسخة' + (names.length ? ' · ' + names.join(' + ') : '') +
      ' — ' + $('pTotal').textContent;
    $('pickEcho').textContent = 'الطلب الحالي: ' + echo;
    $('fSpec').value = echo;
  }

  function renderTiers() {
    var cur = tier();
    var p = prod();
    $('tiersT').querySelector('tbody').innerHTML = TIERS.map(function (t) {
      return '<tr' + (t === cur ? ' class="on"' : '') + '><td><span dir="ltr">' + t.label + '</span></td>' +
        '<td>' + (t.mult === 1 ? '—' : Math.round((1 - t.mult) * 100) + '%') + '</td>' +
        '<td>' + money(unitPrice(t), 2) + '</td></tr>';
    }).join('');
  }

  function renderAll() {
    clampQty(); renderTypes(); renderSelects(); renderFin(); renderDocket(); renderTiers();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderAll();

    $('types').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]');
      if (!b) return;
      state.type = Number(b.getAttribute('data-t'));
      state.size = 0; state.paper = 0;
      state.qty = prod().min;
      renderAll();
    });

    $('size').addEventListener('change', function (e) { state.size = Number(e.target.value); renderDocket(); renderTiers(); });
    $('paper').addEventListener('change', function (e) { state.paper = Number(e.target.value); renderDocket(); renderTiers(); });

    $('qty').addEventListener('input', function (e) {
      state.qty = Number(e.target.value);
      renderDocket(); renderTiers();
    });

    $('fin').addEventListener('change', function (e) {
      var cb = e.target.closest('input[data-f]');
      if (!cb) return;
      state.fin[cb.getAttribute('data-f')] = cb.checked;
      renderDocket(); renderTiers();
    });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      renderDocket(); renderTiers();
    });

    $('go').addEventListener('click', function () {
      document.getElementById('ask').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { $('fName').focus(); }, 500);
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) {
        name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return;
      }
      if (!validContact(contact.value)) {
        contact.classList.add('bad'); msg.className = 'msg err';
        msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return;
      }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة نأكد التفاصيل والسعر.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
