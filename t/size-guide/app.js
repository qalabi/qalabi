(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var KINDS = [
    { id: 'tops', n: 'قمصان وتيشيرتات', cols: ['المقاس', 'الصدر', 'الوسط', 'الطول'],
      rows: [['S', 92, 78, 68], ['M', 98, 84, 70], ['L', 104, 90, 72], ['XL', 110, 96, 74], ['XXL', 116, 102, 76]] },
    { id: 'pants', n: 'بناطيل', cols: ['المقاس', 'الوسط', 'الورك', 'الطول الداخلي'],
      rows: [['28', 72, 92, 78], ['30', 76, 96, 79], ['32', 80, 100, 80], ['34', 84, 104, 81], ['36', 88, 108, 82]] },
    { id: 'shoes', n: 'أحذية', cols: ['المقاس', 'طول القدم'],
      rows: [['39', 24.5], ['40', 25.2], ['41', 26.0], ['42', 26.7], ['43', 27.4], ['44', 28.1], ['45', 28.8]] },
    { id: 'kids', n: 'أطفال', cols: ['العمر', 'الطول', 'الصدر'],
      rows: [['2 سنة', 92, 54], ['4 سنين', 104, 58], ['6 سنين', 116, 62], ['8 سنين', 128, 66], ['10 سنين', 140, 70]] }
  ];

  var state = { kind: 'tops', unit: 'cm' };

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function val(v) {
    if (state.unit === 'cm') return String(v);
    return (v / 2.54).toFixed(1);
  }

  function renderTabs() {
    $('tabs').innerHTML = KINDS.map(function (k) {
      return '<button type="button" class="tab" role="tab" data-k="' + k.id + '" aria-selected="' + (state.kind === k.id) + '">' + k.n + '</button>';
    }).join('');
  }

  function renderTable() {
    var k = KINDS.filter(function (x) { return x.id === state.kind; })[0];
    $('tableCap').textContent = 'جدول مقاسات ' + k.n;
    $('thead').innerHTML = '<tr>' + k.cols.map(function (c, i) {
      return '<th scope="col">' + c + (i === 0 ? '' : ' (' + (state.unit === 'cm' ? 'سم' : 'بوصة') + ')') + '</th>';
    }).join('') + '</tr>';
    $('tbody').innerHTML = k.rows.map(function (r) {
      return '<tr>' + r.map(function (v, i) {
        return '<td>' + (i === 0 ? v : val(v)) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    $('empty').hidden = k.rows.length > 0;
    $('resultLine').textContent = plural(k.rows.length, 'مقاس واحد', 'مقاسين', 'مقاسات') + ' في ' + k.n + ' — ' + (state.unit === 'cm' ? 'بالسنتيمتر' : 'بالبوصة');
    $('unitHint').textContent = state.unit === 'cm' ? 'الأرقام بالسنتيمتر.' : 'الأرقام بالبوصة.';
    $('tgCm').classList.toggle('on', state.unit === 'cm');
    $('tgIn').classList.toggle('on', state.unit === 'in');
    $('tgCm').setAttribute('aria-pressed', state.unit === 'cm');
    $('tgIn').setAttribute('aria-pressed', state.unit === 'in');
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderTabs(); renderTable();

    $('tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (!b) return;
      state.kind = b.getAttribute('data-k');
      renderTabs(); renderTable();
    });
    $('tgCm').addEventListener('click', function () { state.unit = 'cm'; renderTable(); });
    $('tgIn').addEventListener('click', function () { state.unit = 'in'; renderTable(); });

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
