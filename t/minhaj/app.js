(function () {
  'use strict';
  var COURSES = [
    { n: 'أساسيات المحاسبة', t: 'محاسبة', lv: 'مبتدئ', w: 6, s: 12, start: '4 يناير', price: 180, d: 'من القيد الأول لحد ميزان المراجعة، بتمارين على ملفات جاهزة.' },
    { n: 'محاسبة متقدمة', t: 'محاسبة', lv: 'متقدم', w: 8, s: 16, start: '11 يناير', price: 260, d: 'الإقفال والتقارير الشهرية وتحليل الفروق، بملفات شركة تجريبية.' },
    { n: 'إدارة المشاريع', t: 'إدارة', lv: 'متوسط', w: 5, s: 10, start: '18 يناير', price: 220, d: 'تخطيط المشروع وجدوله ومتابعته على قالب واحد بيطلع معاك.' },
    { n: 'مهارات العرض والتقديم', t: 'مهارات', lv: 'مبتدئ', w: 3, s: 6, start: '7 يناير', price: 120, d: 'بناء العرض وتقديمه في دقايق قليلة، بتدريب أمام المجموعة.' },
    { n: 'إكسل للتقارير', t: 'تحليل', lv: 'متوسط', w: 4, s: 8, start: '14 يناير', price: 150, d: 'الجداول المحورية والدوال والتنسيق الشرطي لتقارير شهرية.' },
    { n: 'التسويق الرقمي', t: 'تسويق', lv: 'مبتدئ', w: 6, s: 12, start: '21 يناير', price: 200, d: 'خطة تسويق عملية: القنوات، المحتوى، والقياس من غير تعقيد.' },
    { n: 'كتابة المحتوى', t: 'تسويق', lv: 'متوسط', w: 4, s: 8, start: '25 يناير', price: 160, d: 'هيكل المقال والبوست، ونبرة الكتابة لكل منصة، بتمارين أسبوعية.' },
    { n: 'خدمة العملاء', t: 'مهارات', lv: 'مبتدئ', w: 2, s: 4, start: '5 يناير', price: 90, d: 'الرد على الشكاوى والتعامل مع الحالات الصعبة، بسكريبتات جاهزة.' },
    { n: 'أساسيات تحليل البيانات', t: 'تحليل', lv: 'متوسط', w: 7, s: 14, start: '28 يناير', price: 240, d: 'تنظيف البيانات وقراءة الأرقام وبناء لوحة متابعة بسيطة.' }
  ];
  var RATES = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };
  var TRACKS = ['الكل', 'محاسبة', 'تحليل', 'تسويق', 'مهارات', 'إدارة'];
  var state = { q: '', track: 'الكل', sel: null, cur: 'USD', cursor: -1 };

  var $ = function (id) { return document.getElementById(id); };
  var resultsEl = $('results');

  function money(usd) {
    var v = usd * RATES[state.cur];
    var r = state.cur === 'USD' ? Math.round(v) : Math.round(v / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }
  function filtered() {
    var q = state.q.trim();
    return COURSES.filter(function (c) {
      var okTrack = state.track === 'الكل' || c.t === state.track;
      var okQ = !q || (c.n + ' ' + c.t + ' ' + c.lv + ' ' + c.d).indexOf(q) >= 0;
      return okTrack && okQ;
    });
  }

  function buildChips() {
    $('chips').innerHTML = TRACKS.map(function (t) {
      return '<button type="button" data-t="' + t + '" class="' + (t === state.track ? 'on' : '') + '">' + t + '</button>';
    }).join('');
  }

  function renderList() {
    var list = filtered();
    $('count').textContent = list.length === 1 ? 'دورة واحدة' : list.length + ' دورات';
    $('empty').hidden = list.length > 0;
    resultsEl.innerHTML = list.map(function (c, i) {
      return '<li role="option" data-i="' + i + '" tabindex="-1" class="' + (state.sel === c ? 'on' : '') + '">' +
        '<span class="rName">' + c.n + '</span>' +
        '<span class="rMeta">' + c.t + ' · ' + c.lv + ' · ' + c.w + ' أسابيع · تبدأ ' + c.start + '</span>' +
        '<span class="rPrice">' + money(c.price) + '</span></li>';
    }).join('');
    if (state.cursor >= list.length) state.cursor = list.length - 1;
    return list;
  }

  function renderDetail() {
    var c = state.sel;
    if (!c) {
      $('dTitle').textContent = 'اختار دورة من النتائج';
      $('dDesc').textContent = 'كل دورة ليها وصف قصير ومواعيد وسعر تقديري.';
      ['dTrack', 'dLevel', 'dWeeks', 'dSessions', 'dStart', 'dPrice'].forEach(function (k) { $(k).textContent = '—'; });
      $('pickEcho').textContent = 'مفيش دورة مختارة لسه.';
      $('fCourse').value = '';
      return;
    }
    $('dTitle').textContent = c.n;
    $('dDesc').textContent = c.d;
    $('dTrack').textContent = c.t;
    $('dLevel').textContent = c.lv;
    $('dWeeks').textContent = c.w + ' أسابيع';
    $('dSessions').textContent = c.s + ' جلسة';
    $('dStart').textContent = c.start;
    $('dPrice').textContent = money(c.price);
    $('pickEcho').textContent = 'اختيارك: ' + c.n + ' — ' + c.t + ' · ' + c.lv;
    $('fCourse').value = c.n;
  }

  function select(c) {
    state.sel = c;
    renderList();
    renderDetail();
  }

  $('q').addEventListener('input', function (e) {
    state.q = e.target.value;
    state.cursor = -1;
    $('clear').hidden = !state.q;
    renderList();
  });
  $('clear').addEventListener('click', function () {
    state.q = ''; $('q').value = ''; $('clear').hidden = true; state.cursor = -1; renderList(); $('q').focus();
  });
  $('chips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]');
    if (!b) return;
    state.track = b.getAttribute('data-t');
    buildChips();
    renderList();
  });
  resultsEl.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]');
    if (!li) return;
    select(filtered()[parseInt(li.getAttribute('data-i'), 10)]);
  });
  resultsEl.addEventListener('keydown', function (e) {
    var list = filtered();
    if (!list.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      state.cursor = e.key === 'ArrowDown' ? Math.min(state.cursor + 1, list.length - 1) : Math.max(state.cursor - 1, 0);
      var items = resultsEl.querySelectorAll('li');
      items.forEach(function (x) { x.classList.remove('on'); });
      if (items[state.cursor]) { items[state.cursor].classList.add('on'); items[state.cursor].scrollIntoView({ block: 'nearest' }); }
    } else if (e.key === 'Enter' && state.cursor >= 0) {
      e.preventDefault();
      select(list[state.cursor]);
    }
  });
  $('cur').addEventListener('change', function (e) {
    state.cur = e.target.value;
    renderList();
    renderDetail();
  });

  var acc = $('acc');
  acc.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var panel = btn.nextElementSibling;
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    panel.style.maxHeight = open ? '0px' : panel.scrollHeight + 'px';
  });

  var form = $('form'), msg = $('msg');
  function validContact(v) {
    var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var phone = /^\+?[0-9][0-9\s-]{6,17}$/;
    return email.test(v) || phone.test(v.replace(/[\s-]/g, ''));
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('fName'), contact = $('fContact');
    name.classList.remove('bad'); contact.classList.remove('bad');
    msg.className = 'msg';
    if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
    if (!validContact(contact.value.trim())) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
    msg.textContent = 'بنبعت طلبك…';
    $('submitBtn').disabled = true;
    setTimeout(function () {
      $('submitBtn').disabled = false;
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك' + (state.sel ? ' على دورة ' + state.sel.n : '') + '. هنرد عليك على نفس الوسيلة.';
      form.reset();
      renderDetail();
    }, 500);
  });

  buildChips();
  renderList();
  renderDetail();
})();
