(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var CUR = { USD: { s: '$', r: 1 }, EUR: { s: '€', r: 0.92 }, GBP: { s: '£', r: 0.79 }, AED: { s: 'د.إ ', r: 3.67 }, SAR: { s: 'ر.س ', r: 3.75 } };
  var state = { cur: 'USD', done: {} };

  var PHASES = [
    { id: 'p1', n: 'الاتفاق والوصولات', items: [
      { id: 's1', t: 'توقيع الاتفاق', d: 'نسخة موقعة من الطرفين قبل أي شغل.', m: 'يوم' },
      { id: 's2', t: 'دفعة البدء', d: 'تحويل أول دفعة وإرسال الإيصال.', m: 'يوم' },
      { id: 's3', t: 'فتح قنوات التواصل', d: 'جروب واحد للشغل، وقناة للطوارئ.', m: 'ساعة' }
    ] },
    { id: 'p2', n: 'المحتوى والملفات', items: [
      { id: 's4', t: 'استلام الشعار والهوية', d: 'ملفات مفتوحة أو نسخة عالية الدقة.', m: '٢ يوم' },
      { id: 's5', t: 'النصوص الأولية', d: 'نصوص الخدمات والصفحات من العميل.', m: '٤ أيام' },
      { id: 's6', t: 'الوصول للحسابات', d: 'دومين أو استضافة أو متجر، بصلاحية محدودة.', m: 'يوم' }
    ] },
    { id: 'p3', n: 'الإعداد', items: [
      { id: 's7', t: 'هيكل الصفحات', d: 'خريطة الصفحات والأقسام قبل التصميم.', m: '٢ يوم' },
      { id: 's8', t: 'مراجعة الهيكل', d: 'موافقة مكتوبة على الهيكل.', m: 'يوم' },
      { id: 's9', t: 'تجهيز البيئة', d: 'ريبو ونطاق تجريبي للشغل.', m: 'ساعة' }
    ] },
    { id: 'p4', n: 'التسليم الأول', items: [
      { id: 's10', t: 'نسخة أولى', d: 'صفحة واحدة كاملة للمراجعة.', m: '٥ أيام' },
      { id: 's11', t: 'جولة تعديلات', d: 'تعديل واحد مجمّع، مكتوب في قائمة.', m: '٣ أيام' },
      { id: 's12', t: 'تسليم ودفعة أخيرة', d: 'ملفات مفتوحة وتحويل الباقي.', m: 'يوم' }
    ] }
  ];

  var ALL = [];
  PHASES.forEach(function (p) { p.items.forEach(function (it) { ALL.push(it); }); });

  function money(usd) {
    var c = CUR[state.cur];
    var n = (usd * c.r).toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return c.s + n;
  }

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function render() {
    $('phases').innerHTML = PHASES.map(function (p) {
      var done = p.items.filter(function (it) { return state.done[it.id]; }).length;
      return '<section class="phase"><div class="phHead"><h3>' + p.n + '</h3><span class="phCount">' + done + ' من ' + p.items.length + '</span></div>' +
        '<ul class="stepList">' + p.items.map(function (it) {
          var d = !!state.done[it.id];
          return '<li class="stepRow' + (d ? ' done' : '') + '" data-id="' + it.id + '" role="checkbox" tabindex="0" aria-checked="' + d + '">' +
            '<span class="box" aria-hidden="true"></span>' +
            '<span><span class="stLabel">' + it.t + '<span class="stDesc">' + it.d + '</span></span></span>' +
            '<span class="stTime">' + it.m + '</span></li>';
        }).join('') + '</ul></section>';
    }).join('');

    var total = ALL.length;
    var n = ALL.filter(function (it) { return state.done[it.id]; }).length;
    var pct = Math.round((n / total) * 100);
    $('pct').textContent = pct + '%';
    $('doneCount').textContent = n + ' من ' + total;
    $('ringFg').style.strokeDashoffset = String(327 - (327 * pct) / 100);
    $('pcNote').textContent = n === 0 ? 'ابدأ بأول خطوة تحت.' : (n === total ? 'كل الخطوات خلصت.' : 'فاضل ' + plural(total - n, 'خطوة', 'خطوتين', 'خطوات') + '.');

    var next = ALL.filter(function (it) { return !state.done[it.id]; })[0];
    $('nextTitle').textContent = next ? next.t : 'مفيش خطوة متبقية';
    $('nextDesc').textContent = next ? next.d + ' — المدة المتوقعة: ' + next.m + '.' : 'كل الخطوات معلّمة كـ«تمّت».';
    $('nextDone').disabled = !next;
    $('nextDone').textContent = next ? 'علّمها كـ«تمّت»' : 'خلصت كل الخطوات ✓';
    $('nextDone').setAttribute('data-id', next ? next.id : '');

    $('doneList').innerHTML = ALL.filter(function (it) { return state.done[it.id]; })
      .map(function (it) { return '<li>' + it.t + '</li>'; }).join('') || '<li style="list-style:none">لسه مفيش خطوات معلّمة.</li>';
    $('allDoneNote').textContent = n === total
      ? 'الملف جاهز للتسليم: كل الخطوات معلّمة كـ«تمّت».'
      : 'لسه فيه ' + plural(total - n, 'خطوة', 'خطوتين', 'خطوات') + ' مفتوحة من ' + total + '.';
    $('pkgPrice').textContent = money(120);
  }

  function toggle(id) {
    if (state.done[id]) delete state.done[id]; else state.done[id] = true;
    render();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    render();

    $('phases').addEventListener('click', function (e) {
      var row = e.target.closest('.stepRow');
      if (row) toggle(row.getAttribute('data-id'));
    });
    $('phases').addEventListener('keydown', function (e) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      var row = e.target.closest('.stepRow');
      if (!row) return;
      e.preventDefault();
      toggle(row.getAttribute('data-id'));
    });

    $('nextDone').addEventListener('click', function () {
      var id = $('nextDone').getAttribute('data-id');
      if (id) toggle(id);
    });

    $('resetBtn').addEventListener('click', function () { state.done = {}; render(); });
    $('printBtn').addEventListener('click', function () { window.print(); });
    $('cur').addEventListener('change', function (e) { state.cur = e.target.value; render(); });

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
