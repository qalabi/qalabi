(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var CUR = { USD: { s: '$', r: 1 }, EUR: { s: '€', r: 0.92 }, GBP: { s: '£', r: 0.79 }, AED: { s: 'د.إ ', r: 3.67 }, SAR: { s: 'ر.س ', r: 3.75 } };
  var state = { cycle: 'mo', cur: 'USD' };

  function money(usd) {
    var c = CUR[state.cur];
    var v = usd * c.r;
    var n = v.toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return c.s + n;
  }

  function paint() {
    document.querySelectorAll('.amt').forEach(function (el) {
      var base = Number(el.getAttribute('data-usd'));
      el.textContent = state.cycle === 'yr' ? money(base * 12 * 0.8) : money(base);
    });
    document.querySelectorAll('.per').forEach(function (el) {
      el.textContent = state.cycle === 'yr' ? '/ سنة' : '/ شهر';
    });
    document.querySelectorAll('[data-bill]').forEach(function (el) {
      el.textContent = state.cycle === 'yr'
        ? 'بيتحاسب مرة واحدة في السنة بخصم 20%.'
        : 'بيتحاسب شهري، وتقدر توقف في أي وقت.';
    });
    $('tgM').classList.toggle('on', state.cycle === 'mo');
    $('tgY').classList.toggle('on', state.cycle === 'yr');
    $('tgM').setAttribute('aria-pressed', state.cycle === 'mo');
    $('tgY').setAttribute('aria-pressed', state.cycle === 'yr');
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    paint();
    $('tgM').addEventListener('click', function () { state.cycle = 'mo'; paint(); });
    $('tgY').addEventListener('click', function () { state.cycle = 'yr'; paint(); });
    $('cur').addEventListener('change', function (e) { state.cur = e.target.value; paint(); });

    $('faqList').addEventListener('toggle', function (e) {
      var d = e.target.closest('details');
      if (!d || !d.open) return;
      document.querySelectorAll('#faqList details').forEach(function (x) { if (x !== d) x.open = false; });
    }, true);

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
      if (!validContact(contact.value)) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا استفسارك عن خطة «' + $('fPlan').value + '». هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
