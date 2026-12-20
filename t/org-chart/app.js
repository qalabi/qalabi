(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var DEPTS = ['القيادة', 'تصميم', 'تطوير', 'تسويق'];

  var PEOPLE = [
    { id: 'm1', n: 'ليلى منصور', r: 'المدير التنفيذي', dept: 'القيادة', parent: null, d: 'مسؤولة القرار النهائي والاتفاقات.' },
    { id: 'm2', n: 'سامي خليل', r: 'قائد التصميم', dept: 'تصميم', parent: 'm1', d: 'مسؤول عن جودة التصميم وتسليم الملفات.' },
    { id: 'm3', n: 'نور الدين', r: 'قائد التطوير', dept: 'تطوير', parent: 'm1', d: 'مسؤول عن الأداء والاختبار قبل التسليم.' },
    { id: 'm4', n: 'هدى عامر', r: 'قائدة التسويق', dept: 'تسويق', parent: 'm1', d: 'مسؤولة عن المحتوى والقنوات.' },
    { id: 'm5', n: 'ريم سالم', r: 'مصممة واجهات', dept: 'تصميم', parent: 'm2', d: 'تصميم الصفحات ومكتبة المكونات.' },
    { id: 'm6', n: 'فارس يوسف', r: 'مصمم هوية', dept: 'تصميم', parent: 'm2', d: 'الهوية والأصول البصرية.' },
    { id: 'm7', n: 'مروان علي', r: 'مطوّر صفحات', dept: 'تطوير', parent: 'm3', d: 'تحويل التصميم لصفحات واختبارها.' },
    { id: 'm8', n: 'جنى فؤاد', r: 'كاتبة محتوى', dept: 'تسويق', parent: 'm4', d: 'نصوص الصفحات والمقالات.' },
    { id: 'm9', n: 'باسل حمدي', r: 'محلل أداء', dept: 'تسويق', parent: 'm4', d: 'قياس القنوات وتقارير الاستخدام.' }
  ];

  var state = { dept: 'الكل', q: '', closed: {} };

  function norm(s) { return (s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function initials(n) {
    return n.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('');
  }

  function kids(id) { return PEOPLE.filter(function (p) { return p.parent === id; }); }

  function matches(p) {
    if (state.dept !== 'الكل' && p.dept !== state.dept) return false;
    if (state.q) {
      var n = norm(state.q);
      if (norm(p.n + ' ' + p.r + ' ' + p.dept).indexOf(n) < 0) return false;
    }
    return true;
  }

  /* a person shows if they match, or one of their descendants matches */
  function showsDeep(p) {
    if (matches(p)) return true;
    return kids(p.id).some(showsDeep);
  }

  function nodeHtml(p, depth) {
    var k = kids(p.id).filter(showsDeep);
    var isClosed = !!state.closed[p.id];
    return '<div class="sub"><div class="node' + (depth === 0 ? ' root' : '') + (isClosed ? ' closed' : '') + '" data-id="' + p.id + '">' +
      '<div class="nh"><span class="av">' + initials(p.n) + '</span>' +
      '<span class="nm"><b>' + p.n + '</b><small>' + p.r + '</small></span>' +
      '<span class="dtag">' + p.dept + '</span></div>' +
      '<p class="nd">' + p.d + '</p>' +
      (k.length ? '<button class="tgl" type="button" data-tgl="' + p.id + '">' + (isClosed ? 'افتح ' + plural(k.length, 'شخص', 'شخصين', 'أشخاص') : 'اقفل ' + plural(k.length, 'شخص', 'شخصين', 'أشخاص')) + '</button>' : '') +
      '</div></div>' +
      (k.length ? '<div class="row kids">' + k.map(function (c) { return nodeHtml(c, depth + 1); }).join('') + '</div>' : '');
  }

  function render() {
    var roots = PEOPLE.filter(function (p) { return p.parent === null; }).filter(showsDeep);
    $('org').innerHTML = roots.map(function (r) { return '<div class="lvl">' + nodeHtml(r, 0) + '</div>'; }).join('');
    var shown = PEOPLE.filter(function (p) { return state.dept === 'الكل' && !state.q ? true : showsDeep(p); }).length;
    $('empty').hidden = roots.length > 0;
    $('resultLine').textContent = roots.length
      ? plural(shown, 'شخص ظاهر', 'شخصين ظاهرين', 'أشخاص ظاهرين') + ' من ' + PEOPLE.length
      : 'مفيش حد مطابق';
    $('stPeople').textContent = PEOPLE.length;
    $('stDept').textContent = DEPTS.length;
  }

  function renderChips() {
    $('deptChips').innerHTML = ['الكل'].concat(DEPTS).map(function (d) {
      return '<button type="button" class="chip' + (state.dept === d ? ' on' : '') + '" data-dept="' + d + '">' + d + '</button>';
    }).join('');
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderChips(); render();
    $('fDept').innerHTML = DEPTS.map(function (d) { return '<option>' + d + '</option>'; }).join('');

    $('deptChips').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-dept]');
      if (!b) return;
      state.dept = b.getAttribute('data-dept');
      renderChips(); render();
    });

    $('q').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });

    $('org').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-tgl]');
      if (!b) return;
      var id = b.getAttribute('data-tgl');
      if (state.closed[id]) delete state.closed[id]; else state.closed[id] = true;
      render();
    });

    $('expandAll').addEventListener('click', function () { state.closed = {}; render(); });
    $('collapseAll').addEventListener('click', function () {
      state.closed = {};
      PEOPLE.forEach(function (p) { if (kids(p.id).length) state.closed[p.id] = true; });
      render();
    });

    $('resetF').addEventListener('click', function () {
      state.dept = 'الكل'; state.q = ''; $('q').value = '';
      renderChips(); render();
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
      if (!validContact(contact.value)) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك لإدارة «' + $('fDept').value + '». هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
