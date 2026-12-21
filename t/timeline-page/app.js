(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var TYPES = { start: 'بداية', turn: 'تحوّل', stop: 'توقّف' };

  var STOPS = [
    { y: '2016', t: 'أول شغل', type: 'start', s: 'صفحة واحدة لعميل واحد، ومعاها أول دليل أسلوب.',
      d: ['اتفاق بسيط على صفحة واحدة.', 'اتعلّمنا إن العميل محتاج يشوف الشغل بدري.', 'أول ٤ عملاء جايين من كلام شفهي.'] },
    { y: '2017', t: 'الفريق بقى اتنين', type: 'turn', s: 'أول شخص بيتشارك الشغل، وتقسيم واضح للمهام.',
      d: ['قسمنا الشغل: تصميم وتطوير.', 'بدأنا نسلّم بملفات مفتوحة.', 'اتأخرنا في أول مشروع مشترك.'] },
    { y: '2018', t: 'قوالب بدل مشاريع', type: 'turn', s: 'بنينا أول قالب جاهز بيتباع أكتر من مرة.',
      d: ['القالب الأول خد شهرين.', 'أول ١٠ نسخ اتباعت من غير تفاوض.', 'اتعلمنا إن التوثيق جزء من المنتج.'] },
    { y: '2019', t: 'وقفنا خدمة قديمة', type: 'stop', s: 'وقفنا إدارة حسابات السوشيال، لأنها كانت بتاكل وقت من غير ربح.',
      d: ['الخدمة كانت ٣٠% من الوقت و٨% من الدخل.', 'بلّغنا العملاء قبل شهرين.', 'اتحوّلوا لخدمات المحتوى.'] },
    { y: '2020', t: 'شغل عن بعد بالكامل', type: 'turn', s: 'كل الفريق بقى عن بعد، والقرارات بقت مكتوبة.',
      d: ['كل اجتماع بقى ليه ملاحظات مكتوبة.', 'القرار بيتاخد في نفس اليوم.', 'وقت التسليم قلّ ٢٠%.'] },
    { y: '2022', t: 'قسم محتوى', type: 'start', s: 'قسم جديد للنصوص، وقاعدة أسلوب واحدة لكل المشاريع.',
      d: ['دليل أسلوب واحد لكل الشغل.', 'مراجعة نص قبل التصميم.', 'أول ٣ عملاء لمحتوى بس.'] },
    { y: '2024', t: 'منتجات بدل خدمات', type: 'turn', s: 'اتجاه للمنتجات الجاهزة والقوالب بدل المشاريع المخصصة.',
      d: ['كل قالب بيتنشر بديمو حي.', 'الأسعار بقت مكتوبة على الكارت.', 'الدعم بقي على الإيميل.'] }
  ];

  var state = { type: 'all', closed: {} };

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function renderChips() {
    var opts = [['all', 'كل المحطات']].concat(Object.keys(TYPES).map(function (k) { return [k, TYPES[k]]; }));
    $('chips').innerHTML = opts.map(function (o) {
      return '<button type="button" class="chip' + (state.type === o[0] ? ' on' : '') + '" data-t="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
  }

  function render() {
    var list = STOPS.filter(function (s) { return state.type === 'all' || s.type === state.type; });
    $('tl').innerHTML = list.map(function (s, i) {
      var open = !state.closed[s.y];
      return '<li class="stop-item ' + s.type + '"><span class="yr">' + s.y + '</span>' +
        '<div class="card"><h3>' + s.t + '<span class="tag ' + s.type + '">' + TYPES[s.type] + '</span></h3>' +
        '<p class="sum">' + s.s + '</p>' +
        '<details class="more" data-y="' + s.y + '"' + (open ? ' open' : '') + '><summary>التفاصيل</summary><ul>' +
        s.d.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></details></div></li>';
    }).join('');
    $('empty').hidden = list.length > 0;
    $('resultLine').textContent = list.length
      ? plural(list.length, 'محطة ظاهرة', 'محطتين ظاهرتين', 'محطات ظاهرة') + ' من ' + STOPS.length
      : 'مفيش محطة من النوع ده';
    $('stStops').textContent = STOPS.length;
    $('stYears').textContent = Number(STOPS[STOPS.length - 1].y) - Number(STOPS[0].y);
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderChips(); render();

    $('chips').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]');
      if (!b) return;
      state.type = b.getAttribute('data-t');
      renderChips(); render();
    });

    $('openAll').addEventListener('click', function () { state.closed = {}; render(); });
    $('closeAll').addEventListener('click', function () {
      state.closed = {};
      STOPS.forEach(function (s) { state.closed[s.y] = true; });
      render();
    });
    $('resetF').addEventListener('click', function () { state.type = 'all'; renderChips(); render(); });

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
