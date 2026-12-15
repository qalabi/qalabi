(function () {
  'use strict';

  var Q = [
    { k: 'animal', q: 'الحالة لمين؟', opts: [
      { v: 'قطة', em: '🐈' }, { v: 'كلب', em: '🐕' }, { v: 'طائر', em: '🐦' }, { v: 'حيوان صغير تاني', em: '🐇' }
    ] },
    { k: 'symptom', q: 'إيه اللي مقلقك؟', opts: [
      { v: 'تطعيم أو متابعة روتينية', em: '💉' },
      { v: 'قلة أكل أو خمول', em: '😴' },
      { v: 'قيء أو إسهال', em: '🤢' },
      { v: 'عرج أو إصابة', em: '🦴' },
      { v: 'حكة أو مشكلة في الجلد', em: '🧴' }
    ] },
    { k: 'when', q: 'من إمتى؟', opts: [
      { v: 'النهارده', em: '⏱' }, { v: 'من يوم لثلاثة', em: '📅' }, { v: 'أكتر من أسبوع', em: '🗓' }, { v: 'دي زيارة مش مشكلة', em: '✅' }
    ] }
  ];

  var SERVICES = [
    { n: 'كشف عام', inc: 'فحص كامل + وزن وحرارة', lo: 30, hi: 55 },
    { n: 'تطعيم ومتابعة', inc: 'تطعيم حسب الجدول + متابعة', lo: 25, hi: 45 },
    { n: 'كشف عظام وأشعة', inc: 'فحص + أشعة تشخيصية', lo: 55, hi: 110 },
    { n: 'كشف جلدية', inc: 'فحص الجلد + خطة علاج', lo: 40, hi: 75 },
    { n: 'طوارئ', inc: 'استقبال سريع خارج المواعيد', lo: 70, hi: 140 }
  ];

  var R = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };

  var state = { step: 0, ans: {}, done: false, result: null, cur: 'USD' };

  var $ = function (id) { return document.getElementById(id); };

  function money(v) {
    var x = v * R[state.cur];
    var r = state.cur === 'USD' ? Math.round(x) : Math.round(x / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }

  function decide() {
    var s = state.ans.symptom, w = state.ans.when;
    if (s === 'تطعيم أو متابعة روتينية') {
      return { n: 'تطعيم ومتابعة', d: 'زيارة قصيرة للتطعيم أو المتابعة الدورية، من غير كشف كامل إلا لو الطبيب شاف حاجة.', lo: 25, hi: 45, t: '١٥–٢٠ دقيقة', b: 'روتيني', c: '' };
    }
    if (s === 'قيء أو إسهال') {
      if (w === 'النهارده') return { n: 'طوارئ وكشف سريع', d: 'قيء أو إسهال بدأ النهارده — الأولوية للاستقبال السريع عشان الجفاف.', lo: 70, hi: 140, t: '٣٠–٤٥ دقيقة', b: 'النهارده', c: 'now' };
      return { n: 'كشف عام + تحاليل', d: 'الأعراض مستمرة من يوم أو أكتر — كشف وتحاليل عشان نعرف السبب.', lo: 45, hi: 90, t: '٣٠ دقيقة', b: 'خلال يومين', c: 'soon' };
    }
    if (s === 'عرج أو إصابة') {
      return { n: 'كشف عظام وأشعة', d: 'عرج أو إصابة محتاجة فحص عظام وأشعة قبل أي علاج.', lo: 55, hi: 110, t: '٤٠ دقيقة', b: 'النهارده', c: 'now' };
    }
    if (s === 'حكة أو مشكلة في الجلد') {
      return { n: 'كشف جلدية', d: 'حكة أو مشكلة جلدية — فحص وخطة علاج، ومتابعة بعد أسبوعين.', lo: 40, hi: 75, t: '٢٥ دقيقة', b: 'خلال أيام', c: 'soon' };
    }
    return { n: 'كشف عام + تحاليل', d: 'قلة أكل أو خمول — كشف عام وتحاليل دم بسيطة لتحديد السبب.', lo: 40, hi: 80, t: '٣٠ دقيقة', b: 'خلال يومين', c: 'soon' };
  }

  function renderDots() {
    $('dots').innerHTML = Q.map(function (_, i) {
      return '<span' + (i <= state.step || state.done ? ' class="on"' : '') + '></span>';
    }).join('');
  }

  function renderStep() {
    var q = Q[state.step];
    $('qStep').textContent = 'سؤال ' + (state.step + 1) + ' من ' + Q.length;
    $('qTitle').textContent = q.q;
    $('opts').innerHTML = q.opts.map(function (o) {
      var on = state.ans[q.k] === o.v;
      return '<button type="button" data-v="' + o.v + '"' + (on ? ' class="on"' : '') + '>' +
        '<span class="em" aria-hidden="true">' + o.em + '</span><span>' + o.v + '</span></button>';
    }).join('');
    $('qBack').disabled = state.step === 0;
    renderDots();
  }

  function renderResult() {
    var r = state.result;
    if (!r) {
      $('rService').textContent = 'جاوب الأسئلة وهتظهر الخدمة المناسبة';
      $('rDesc').textContent = 'الخدمة ونطاق السعر ومدة الزيارة بيظهروا هنا.';
      $('rPrice').textContent = '—';
      $('rTime').textContent = '—';
      $('rBadge').textContent = '—';
      $('rBadge').className = 'badge';
      $('rGo').disabled = true;
      $('pickEcho').textContent = 'مفيش خدمة مختارة لسه — ابدأ من الأسئلة فوق.';
      $('fService').value = '';
      return;
    }
    $('rService').textContent = r.n;
    $('rDesc').textContent = r.d + (state.ans.animal ? ' (' + state.ans.animal + ')' : '');
    $('rPrice').textContent = money(r.lo) + ' – ' + money(r.hi);
    $('rTime').textContent = r.t;
    $('rBadge').textContent = r.b;
    $('rBadge').className = 'badge' + (r.c ? ' ' + r.c : '');
    $('rGo').disabled = false;
    $('pickEcho').textContent = 'الخدمة المقترحة: ' + r.n + ' — ' + money(r.lo) + ' إلى ' + money(r.hi) + '.';
    $('fService').value = r.n;
  }

  function renderServices() {
    $('servBody').innerHTML = SERVICES.map(function (s) {
      return '<tr><td>' + s.n + '</td><td>' + s.inc + '</td><td>' + money(s.lo) + ' – ' + money(s.hi) + '</td></tr>';
    }).join('');
  }

  function renderAll() {
    if (state.done) { renderDots(); } else { renderStep(); }
    renderResult(); renderServices();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderAll();

    $('opts').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]');
      if (!b) return;
      var q = Q[state.step];
      state.ans[q.k] = b.getAttribute('data-v');
      if (state.step < Q.length - 1) {
        state.step++;
        renderStep();
      } else {
        state.done = true;
        state.result = decide();
        renderAll();
      }
    });

    $('qBack').addEventListener('click', function () {
      if (state.step === 0) return;
      state.step--;
      state.done = false;
      renderStep();
    });

    $('qReset').addEventListener('click', function () {
      state = { step: 0, ans: {}, done: false, result: null, cur: state.cur };
      renderAll();
      $('result').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('rGo').addEventListener('click', function () {
      document.getElementById('ask').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { $('fName').focus(); }, 500);
    });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      renderResult(); renderServices();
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
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة نأكد الميعاد.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
