(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var CATS = { fix: 'تركيبات', tools: 'عدد', elec: 'كهربا', paint: 'دهانات' };

  var ITEMS = [
    { name: 'محبس نحاس نصف بوصة', code: 'FX-1042', cat: 'fix', price: 6.5, stock: 240 },
    { name: 'كوع بلاستيك ٣/٤', code: 'FX-1088', cat: 'fix', price: 1.8, stock: 900 },
    { name: 'خرطوم مرن متر', code: 'FX-1120', cat: 'fix', price: 3.2, stock: 60 },
    { name: 'سيفون كامل', code: 'FX-1177', cat: 'fix', price: 18.0, stock: 0 },
    { name: 'طقم مفكات ٦ قطع', code: 'TL-2010', cat: 'tools', price: 14.0, stock: 130 },
    { name: 'مفتاح إنجليزي ١٠ بوصة', code: 'TL-2044', cat: 'tools', price: 22.5, stock: 44 },
    { name: 'شاكوش ٥٠٠ جرام', code: 'TL-2061', cat: 'tools', price: 11.0, stock: 210 },
    { name: 'متر قياس ٥ متر', code: 'TL-2093', cat: 'tools', price: 4.5, stock: 0 },
    { name: 'منشار حديد', code: 'TL-2115', cat: 'tools', price: 27.0, stock: 18 },
    { name: 'مفك كهرباء قلم', code: 'EL-3007', cat: 'elec', price: 5.5, stock: 320 },
    { name: 'كابل ٢ مم لفة ١٠٠ متر', code: 'EL-3041', cat: 'elec', price: 64.0, stock: 25 },
    { name: 'مفتاح إنارة مزدوج', code: 'EL-3078', cat: 'elec', price: 8.0, stock: 410 },
    { name: 'فيشة ثلاثية', code: 'EL-3102', cat: 'elec', price: 3.9, stock: 700 },
    { name: 'لمبة ليد ٩ وات', code: 'EL-3130', cat: 'elec', price: 2.4, stock: 1200 },
    { name: 'دوكو بلاستيك ٩ لتر', code: 'PT-4005', cat: 'paint', price: 34.0, stock: 70 },
    { name: 'معجون لتر', code: 'PT-4032', cat: 'paint', price: 7.8, stock: 150 },
    { name: 'رول دهان ٩ بوصة', code: 'PT-4060', cat: 'paint', price: 6.0, stock: 0 },
    { name: 'فرشة ٤ بوصة', code: 'PT-4088', cat: 'paint', price: 4.2, stock: 260 },
    { name: 'تنر لتر', code: 'PT-4114', cat: 'paint', price: 5.1, stock: 48 },
    { name: 'شريط لحام ٥٠ متر', code: 'FX-1203', cat: 'fix', price: 2.9, stock: 540 },
    { name: 'صامولة نحاس ١ بوصة', code: 'FX-1231', cat: 'fix', price: 9.4, stock: 12 },
    { name: 'مفك اختبار تيار', code: 'EL-3155', cat: 'elec', price: 4.8, stock: 95 },
    { name: 'صنفرة خشب ٥ ورقة', code: 'PT-4139', cat: 'paint', price: 3.3, stock: 380 },
    { name: 'زاوية حديد ٢ متر', code: 'TL-2140', cat: 'tools', price: 15.6, stock: 8 }
  ];

  var PER = 8;
  var state = { q: '', cat: 'all', sort: 'name', dir: 1, page: 1 };

  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  }

  function stockState(n) {
    if (n === 0) return { cls: 'out', label: 'خلص' };
    if (n < 50) return { cls: 'low', label: 'كمية محدودة' };
    return { cls: 'ok', label: 'متوفّر' };
  }

  function filtered() {
    var q = norm(state.q);
    return ITEMS.filter(function (it) {
      if (state.cat !== 'all' && it.cat !== state.cat) return false;
      if (!q) return true;
      return norm(it.name).indexOf(q) > -1 || norm(it.code).indexOf(q) > -1;
    }).sort(function (a, b) {
      var k = state.sort, x = a[k], y = b[k];
      if (k === 'name' || k === 'code') return x.localeCompare(y, 'ar') * state.dir;
      return (x - y) * state.dir;
    });
  }

  function renderChips() {
    var box = $('chips');
    box.innerHTML = '';
    var all = document.createElement('button');
    all.type = 'button'; all.setAttribute('data-c', 'all');
    all.setAttribute('aria-pressed', String(state.cat === 'all'));
    all.textContent = 'كل الأقسام';
    box.appendChild(all);
    Object.keys(CATS).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-c', k);
      b.setAttribute('aria-pressed', String(state.cat === k));
      b.textContent = CATS[k];
      box.appendChild(b);
    });
  }

  function renderTable() {
    var rows = filtered();
    var pages = Math.max(1, Math.ceil(rows.length / PER));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PER;
    var page = rows.slice(start, start + PER);

    var tb = $('tbody');
    tb.innerHTML = '';
    page.forEach(function (it) {
      var st = stockState(it.stock);
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td data-l="الصنف"><span class="nm">' + it.name + '</span></td>' +
        '<td data-l="الكود"><span class="cd">' + it.code + '</span></td>' +
        '<td data-l="السعر" class="num"><bdi dir="ltr">$' + it.price.toFixed(2) + '</bdi></td>' +
        '<td data-l="المخزون" class="num">' + it.stock + '</td>' +
        '<td data-l="الحالة"><span class="badge ' + st.cls + '">' + st.label + '</span></td>';
      tb.appendChild(tr);
    });

    $('empty').hidden = rows.length > 0;
    $('tbl').hidden = rows.length === 0;
    $('pager').hidden = rows.length === 0;
    $('resultLine').textContent = rows.length
      ? rows.length + ' صنف · صفحة ' + state.page + ' من ' + pages
      : 'مفيش نتائج';

    var pg = $('pager');
    pg.innerHTML = '';
    if (rows.length) {
      var prev = document.createElement('button');
      prev.type = 'button'; prev.className = 'pn'; prev.textContent = 'السابق';
      prev.disabled = state.page === 1;
      prev.addEventListener('click', function () { state.page--; renderTable(); });
      pg.appendChild(prev);
      for (var i = 1; i <= pages; i++) {
        (function (n) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = n;
          b.setAttribute('aria-current', String(n === state.page));
          b.addEventListener('click', function () { state.page = n; renderTable(); });
          pg.appendChild(b);
        })(i);
      }
      var next = document.createElement('button');
      next.type = 'button'; next.className = 'pn'; next.textContent = 'التالي';
      next.disabled = state.page === pages;
      next.addEventListener('click', function () { state.page++; renderTable(); });
      pg.appendChild(next);
    }

    Array.prototype.forEach.call(document.querySelectorAll('.tbl thead th'), function (th) {
      var btn = th.querySelector('button');
      if (!btn) return;
      var k = btn.getAttribute('data-sort');
      if (k === state.sort) th.setAttribute('aria-sort', state.dir === 1 ? 'ascending' : 'descending');
      else th.setAttribute('aria-sort', 'none');
    });
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderChips(); renderTable();
    $('stRows').textContent = ITEMS.length;
    $('stCats').textContent = Object.keys(CATS).length;
    $('stPage').textContent = PER;

    $('q').addEventListener('input', function (e) {
      state.q = e.target.value; state.page = 1;
      $('clearQ').hidden = !state.q;
      renderTable();
    });
    $('clearQ').addEventListener('click', function () {
      state.q = ''; $('q').value = ''; $('clearQ').hidden = true; state.page = 1; renderTable();
    });
    $('chips').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]');
      if (!b) return;
      state.cat = b.getAttribute('data-c'); state.page = 1;
      renderChips(); renderTable();
    });
    $('resetF').addEventListener('click', function () {
      state.q = ''; state.cat = 'all'; state.page = 1;
      $('q').value = ''; $('clearQ').hidden = true;
      renderChips(); renderTable();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tbl thead button[data-sort]'), function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-sort');
        if (state.sort === k) state.dir = -state.dir;
        else { state.sort = k; state.dir = k === 'name' || k === 'code' ? 1 : -1; }
        state.page = 1;
        renderTable();
      });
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
