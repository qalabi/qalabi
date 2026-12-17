(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var CUR = { USD: { s: '$', r: 1 }, EUR: { s: '€', r: 0.92 }, GBP: { s: '£', r: 0.79 }, AED: { s: 'د.إ ', r: 3.67 }, SAR: { s: 'ر.س ', r: 3.75 } };

  var state = {
    cur: 'USD',
    items: [
      { d: 'تصميم هوية', q: 1, p: 900 },
      { d: 'صفحة موقع', q: 5, p: 180 },
      { d: 'كتابة محتوى', q: 3, p: 120 }
    ]
  };

  function money(usd) {
    var c = CUR[state.cur];
    var v = usd * c.r;
    var n = v.toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return c.s + n;
  }

  function totals() {
    var sub = state.items.reduce(function (a, it) { return a + (it.q * it.p); }, 0);
    var dp = Math.min(100, Math.max(0, Number($('disc').value) || 0));
    var tp = Math.min(40, Math.max(0, Number($('tax').value) || 0));
    var disc = sub * dp / 100;
    var after = sub - disc;
    var tax = after * tp / 100;
    return { sub: sub, disc: disc, tax: tax, total: after + tax, n: state.items.length };
  }

  function rowHtml(it, i) {
    return '<tr data-i="' + i + '">' +
      '<td><input type="text" class="d" value="' + esc(it.d) + '" aria-label="وصف البند"></td>' +
      '<td class="num"><input type="number" class="q" min="1" step="1" value="' + it.q + '" aria-label="الكمية"></td>' +
      '<td class="num"><input type="number" class="p" min="0" step="10" value="' + it.p + '" aria-label="سعر الوحدة"></td>' +
      '<td class="line">' + money(it.q * it.p) + '</td>' +
      '<td class="del"><button type="button" data-del="' + i + '" aria-label="احذف البند">×</button></td>' +
      '</tr>';
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  function render() {
    $('rows').innerHTML = state.items.map(rowHtml).join('');
    $('empty').hidden = state.items.length > 0;
    $('itemsTable').hidden = state.items.length === 0;

    var t = totals();
    $('sCount').textContent = t.n;
    $('sSub').textContent = money(t.sub);
    $('sDisc').textContent = '-' + money(t.disc);
    $('sTax').textContent = money(t.tax);
    $('sTotal').textContent = money(t.total);
    $('sumNote').textContent = t.n ? 'الأسعار تقديرية، والدفع مش على الصفحة.' : 'ضيف بند واحد على الأقل عشان يطلع إجمالي.';

    $('shNo').textContent = $('qno').value || '—';
    $('shDate').textContent = fmtDate($('qdate').value);
    $('shClient').textContent = $('client').value || '—';
    $('shProject').textContent = $('project').value || '—';
    $('shRows').innerHTML = state.items.length
      ? state.items.map(function (it) {
          return '<tr><td>' + esc(it.d) + '</td><td>' + it.q + '</td><td>' + money(it.p) + '</td><td>' + money(it.q * it.p) + '</td></tr>';
        }).join('')
      : '<tr><td colspan="4">مفيش بنود في العرض.</td></tr>';
    $('shSub').textContent = money(t.sub);
    $('shDisc').textContent = '-' + money(t.disc);
    $('shTax').textContent = money(t.tax);
    $('shTotal').textContent = money(t.total);

    $('miniNo').textContent = $('qno').value || 'Q-1042';
    $('miniTotal').textContent = money(t.total);
  }

  function fmtDate(v) {
    if (!v) return '—';
    var d = new Date(v + 'T00:00:00');
    if (isNaN(d)) return '—';
    var m = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    var today = new Date();
    $('qdate').value = today.toISOString().slice(0, 10);

    render();

    $('rows').addEventListener('input', function (e) {
      var tr = e.target.closest('tr');
      if (!tr) return;
      var i = Number(tr.getAttribute('data-i'));
      var it = state.items[i];
      if (!it) return;
      if (e.target.classList.contains('d')) it.d = e.target.value;
      else if (e.target.classList.contains('q')) it.q = Math.max(1, Math.round(Number(e.target.value) || 1));
      else if (e.target.classList.contains('p')) it.p = Math.max(0, Number(e.target.value) || 0);
      render();
      var again = document.querySelector('tr[data-i="' + i + '"] .' + (e.target.classList.contains('d') ? 'd' : e.target.classList.contains('q') ? 'q' : 'p'));
      if (again && document.activeElement !== again) {
        again.focus();
        try { if (again.type === 'text') again.setSelectionRange(again.value.length, again.value.length); } catch (err) { /* number inputs have no selection */ }
      }
    });

    $('rows').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-del]');
      if (!b) return;
      state.items.splice(Number(b.getAttribute('data-del')), 1);
      render();
    });

    $('addBtn').addEventListener('click', function () {
      state.items.push({ d: '', q: 1, p: 0 });
      render();
      var inputs = document.querySelectorAll('#rows .d');
      if (inputs.length) inputs[inputs.length - 1].focus();
    });

    $('presets').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-p]');
      if (!b) return;
      var parts = b.getAttribute('data-p').split('|');
      state.items.push({ d: parts[0], q: Number(parts[1]), p: Number(parts[2]) });
      render();
    });

    ['disc', 'tax'].forEach(function (id) { $(id).addEventListener('input', render); });
    ['client', 'project', 'qno', 'qdate'].forEach(function (id) { $(id).addEventListener('input', render); });

    $('cur').addEventListener('change', function (e) { state.cur = e.target.value; render(); });

    $('printBtn').addEventListener('click', function () { window.print(); });

    $('resetBtn').addEventListener('click', function () {
      state.items = [];
      render();
      $('addBtn').focus();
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
