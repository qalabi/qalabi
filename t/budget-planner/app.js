(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var BUDGET = 3000;

  var CATS = [
    { k: 'home',  n: 'سكن',        c: '#0e7a5f', max: 40 },
    { k: 'food',  n: 'أكل',        c: '#1f9d7a', max: 25 },
    { k: 'trans', n: 'مواصلات',    c: '#4c7a8f', max: 12 },
    { k: 'bills', n: 'فواتير',     c: '#8a6bb5', max: 12 },
    { k: 'learn', n: 'تعليم',      c: '#c98a2b', max: 10 },
    { k: 'fun',   n: 'ترفيه',      c: '#d2684f', max: 10 },
    { k: 'save',  n: 'ادخار',      c: '#8d9c3c', max: 20 }
  ];

  var DEFAULTS = { home: 1100, food: 550, trans: 280, bills: 230, learn: 140, fun: 200, save: 300 };
  var state = { income: BUDGET, v: {} };

  function reset() {
    state.income = BUDGET;
    state.v = {};
    CATS.forEach(function (c) { state.v[c.k] = DEFAULTS[c.k]; });
    $('income').value = BUDGET;
  }

  function money(n) {
    var v = Math.round(n);
    var abs = Math.abs(v).toLocaleString('en-US');
    return v < 0 ? '-$' + abs : '$' + abs;
  }

  function total() {
    return CATS.reduce(function (a, c) { return a + (state.v[c.k] || 0); }, 0);
  }

  function renderRows() {
    var box = $('rows');
    box.innerHTML = '';
    CATS.forEach(function (c) {
      var v = state.v[c.k] || 0;
      var row = document.createElement('div');
      row.className = 'row';

      var nm = document.createElement('div');
      nm.className = 'nm';
      var sw = document.createElement('span');
      sw.className = 'sw';
      sw.style.background = c.c;
      nm.appendChild(sw);
      nm.appendChild(document.createTextNode(c.n));

      var inp = document.createElement('input');
      inp.type = 'range';
      inp.min = '0';
      inp.max = String(Math.round(state.income * c.max / 100) || 10);
      inp.step = '10';
      inp.value = String(v);
      inp.setAttribute('aria-label', 'مبلغ بند ' + c.n);
      inp.addEventListener('input', function () {
        state.v[c.k] = Number(inp.value);
        renderNumbers();
      });

      var val = document.createElement('div');
      val.className = 'val';
      val.setAttribute('data-k', c.k);
      var b = document.createElement('bdi');
      b.setAttribute('dir', 'ltr');
      b.textContent = money(v);
      val.appendChild(b);
      var pct = document.createElement('small');
      pct.textContent = (state.income > 0 ? Math.round(v / state.income * 100) : 0) + '% من الدخل';
      val.appendChild(pct);

      row.appendChild(nm); row.appendChild(inp); row.appendChild(val);
      box.appendChild(row);
    });
  }

  function renderNumbers() {
    var inc = state.income;
    var t = total();
    var left = inc - t;

    Array.prototype.forEach.call(document.querySelectorAll('.val'), function (el) {
      var k = el.getAttribute('data-k');
      var v = state.v[k] || 0;
      el.querySelector('bdi').textContent = money(v);
      el.querySelector('small').textContent = (inc > 0 ? Math.round(v / inc * 100) : 0) + '% من الدخل';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.row input[type="range"]'), function (inp, i) {
      var c = CATS[i];
      inp.max = String(Math.max(10, Math.round(inc * c.max / 100)));
    });

    $('stIncome').textContent = money(inc);
    $('stSpend').textContent = money(t);
    $('stLeft').textContent = money(left);
    $('dTotal').textContent = money(t);

    var dLeft = $('dLeft');
    dLeft.textContent = money(left);
    dLeft.className = left < 0 ? 'neg' : '';

    // donut
    var segs = [];
    var acc = 0;
    if (t > 0) {
      CATS.forEach(function (c) {
        var v = state.v[c.k] || 0;
        if (!v) return;
        var from = acc / t * 100;
        acc += v;
        var to = acc / t * 100;
        segs.push(c.c + ' ' + from.toFixed(2) + '% ' + to.toFixed(2) + '%');
      });
    }
    $('donut').style.background = segs.length ? 'conic-gradient(' + segs.join(',') + ')' : 'conic-gradient(#e9ece6 0 100%)';

    // keys
    var keys = $('keys');
    keys.innerHTML = '';
    CATS.forEach(function (c) {
      var v = state.v[c.k] || 0;
      if (!v) return;
      var li = document.createElement('li');
      var kl = document.createElement('span');
      kl.className = 'kl';
      var d = document.createElement('span');
      d.className = 'kdot';
      d.style.background = c.c;
      kl.appendChild(d);
      kl.appendChild(document.createTextNode(c.n));
      var b = document.createElement('b');
      b.textContent = Math.round(v / t * 100) + '%';
      li.appendChild(kl); li.appendChild(b);
      keys.appendChild(li);
    });

    // states
    var zero = inc <= 0;
    $('empty').hidden = !zero;
    $('rows').hidden = zero;
    $('warn').hidden = zero || left >= 0;
    if (!zero && left < 0) {
      $('warn').textContent = 'المصروف زيادة عن الدخل بـ ' + money(-left) + '. قلّل بند أو ارفع الدخل عشان الخطة تبقى مظبوطة.';
    }
  }

  function summary() {
    var t = total();
    var lines = ['خطة مصروف شهر — ' + money(state.income)];
    CATS.forEach(function (c) {
      lines.push('- ' + c.n + ': ' + money(state.v[c.k] || 0));
    });
    lines.push('المصروف: ' + money(t));
    lines.push('الفاضي: ' + money(state.income - t));
    return lines.join('\n');
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    reset();
    renderRows();
    renderNumbers();

    $('income').addEventListener('input', function (e) {
      var v = Number(e.target.value);
      state.income = isNaN(v) || v < 0 ? 0 : v;
      renderNumbers();
    });
    $('resetBtn').addEventListener('click', function () {
      reset(); renderRows(); renderNumbers();
      var m = $('copyMsg'); m.className = 'msg'; m.textContent = '';
    });
    $('fillBtn').addEventListener('click', function () {
      reset(); renderRows(); renderNumbers();
    });
    $('copyBtn').addEventListener('click', function () {
      var m = $('copyMsg');
      function ok() { m.className = 'msg ok'; m.textContent = 'اتنسخت. جاهزة تلزقها في أي مكان.'; }
      function bad() { m.className = 'msg err'; m.textContent = 'المتصفح رفض النسخ. حدّد الأرقام وانسخها بإيدك.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary()).then(ok).catch(bad);
      } else { bad(); }
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
      if (!validContact(contact.value)) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا استفسارك. هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
