(function () {
  'use strict';

  var SHIPMENTS = {
    'MJ-1042': {
      status: 'في الطريق', cls: 'transit',
      eta: 'الوصول المتوقع: بكرة قبل 6 المغرب',
      steps: [
        { t: 'تم استلام الشحنة', d: '2026-12-13 09:12', s: 'done' },
        { t: 'خرجت من مركز الفرز', d: '2026-12-13 18:40', s: 'done' },
        { t: 'في الطريق لمركز التوزيع', d: '2026-12-14 07:05', s: 'now' },
        { t: 'خارج للتوصيل', d: 'متوقع 2026-12-15', s: '' },
        { t: 'تم التسليم', d: 'متوقع 2026-12-15', s: '' }
      ]
    },
    'MJ-2087': {
      status: 'تم التسليم', cls: '',
      eta: 'تم التسليم في 2026-12-12 الساعة 14:20',
      steps: [
        { t: 'تم استلام الشحنة', d: '2026-12-10 11:02', s: 'done' },
        { t: 'خرجت من مركز الفرز', d: '2026-12-10 20:15', s: 'done' },
        { t: 'في مركز التوزيع', d: '2026-12-11 06:30', s: 'done' },
        { t: 'خارج للتوصيل', d: '2026-12-12 08:45', s: 'done' },
        { t: 'تم التسليم', d: '2026-12-12 14:20', s: 'done' }
      ]
    },
    'MJ-3311': {
      status: 'متأخرة يوم', cls: 'late',
      eta: 'الوصول المتوقع اتأخر: 2026-12-16',
      steps: [
        { t: 'تم استلام الشحنة', d: '2026-12-11 15:20', s: 'done' },
        { t: 'خرجت من مركز الفرز', d: '2026-12-12 09:00', s: 'done' },
        { t: 'في مركز التوزيع', d: '2026-12-13 21:10', s: 'now' },
        { t: 'خارج للتوصيل', d: 'متوقع 2026-12-16', s: '' },
        { t: 'تم التسليم', d: 'متوقع 2026-12-16', s: '' }
      ]
    }
  };

  var SERVICES = [
    { n: 'توصيل نفس اليوم', d: 'داخل نفس المدينة', w: 'لحد 10 كجم', usd: 6 },
    { n: 'شحن محلي', d: 'من 1 إلى 3 أيام عمل', w: 'لحد 30 كجم', usd: 4 },
    { n: 'شحن دولي', d: 'من 4 إلى 9 أيام عمل', w: 'لحد 50 كجم', usd: 18 },
    { n: 'تخزين شهري', d: 'مستودع مغلق', w: 'للمتر المكعب', usd: 12 }
  ];

  var R = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };

  var state = { cur: 'USD', current: null, timer: null };

  var $ = function (id) { return document.getElementById(id); };

  function money(usd) {
    var v = usd * R[state.cur];
    var r = state.cur === 'USD' ? Math.round(v) : Math.round(v / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }

  function show(which) {
    ['stateEmpty', 'stateLoading', 'stateError', 'stateResult'].forEach(function (k) {
      $(k).hidden = (k !== which);
    });
  }

  function renderResult(code) {
    var s = SHIPMENTS[code];
    $('rNum').textContent = code;
    var b = $('rBadge');
    b.textContent = s.status;
    b.className = 'badge' + (s.cls ? ' ' + s.cls : '');
    $('rEta').textContent = s.eta;
    $('rSteps').innerHTML = s.steps.map(function (st) {
      return '<li' + (st.s ? ' class="' + st.s + '"' : '') + '><b>' + st.t + '</b><span dir="ltr">' + st.d + '</span></li>';
    }).join('');
    show('stateResult');
    $('pickEcho').textContent = 'الشحنة ' + code + ' — ' + s.status + '. لو محتاج شحنة زيها، ابعت التفاصيل تحت.';
    $('fRoute').value = '';
  }

  function track(code) {
    var c = (code || '').trim().toUpperCase();
    var input = $('tn');
    input.classList.remove('bad');
    if (!c) {
      input.classList.add('bad');
      $('errMsg').textContent = 'اكتب رقم الشحنة الأول.';
      show('stateError');
      input.focus();
      return;
    }
    show('stateLoading');
    clearTimeout(state.timer);
    state.timer = setTimeout(function () {
      if (SHIPMENTS[c]) {
        state.current = c;
        renderResult(c);
      } else {
        state.current = null;
        input.classList.add('bad');
        $('errMsg').textContent = 'مفيش شحنة بالرقم «' + c + '». راجع الرقم، أو جرّب واحد من الأرقام الجاهزة فوق.';
        show('stateError');
        $('pickEcho').textContent = 'مفيش شحنة مختارة — التفاصيل بتتكتب لوحدها لو تتبّعت رقم.';
      }
    }, 550);
  }

  function renderServices() {
    $('servBody').innerHTML = SERVICES.map(function (s) {
      return '<tr><td>' + s.n + '</td><td>' + s.d + '</td><td>' + s.w + '</td><td>' + money(s.usd) + '</td></tr>';
    }).join('');
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderServices();
    show('stateEmpty');

    $('trackForm').addEventListener('submit', function (e) {
      e.preventDefault();
      track($('tn').value);
    });

    $('tnHint').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-demo]');
      if (!b) return;
      $('tn').value = b.getAttribute('data-demo');
      track($('tn').value);
    });

    $('tn').addEventListener('input', function () { $('tn').classList.remove('bad'); });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      renderServices();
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
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة بالسعر والميعاد.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
