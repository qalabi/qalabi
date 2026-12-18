(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var JOBS = [
    { id: 'j1', t: 'مصمم واجهات', co: 'استوديو تصميم', type: 'full', typeT: 'دوام كامل', level: 'mid', levelT: 'متوسط', pay: '$1,800 – $2,600 / شهر',
      tasks: ['تصميم صفحات من الوايرفريم للتسليم', 'بناء مكتبة مكونات واحدة تستخدمها باقي الفرق', 'مراجعة تنفيذ التطوير مع المطوّر'],
      need: ['خبرة سنتين في تصميم واجهات', 'ملف أعمال فيه 3 مشاريع كاملة', 'شغل منظم بملفات مفتوحة'] },
    { id: 'j2', t: 'مطوّر صفحات ستاتيك', co: 'فريق منتجات', type: 'remote', typeT: 'عن بعد', level: 'junior', levelT: 'مبتدئ', pay: '$900 – $1,400 / شهر',
      tasks: ['تحويل تصميم جاهز لصفحات HTML وCSS', 'مراجعة الأداء على الموبايل', 'اختبار الصفحات على سبع مقاسات'],
      need: ['HTML وCSS كويسين', 'معرفة أساسيات الجافاسكريبت', 'تفاصيل دقيقة في الـRTL'] },
    { id: 'j3', t: 'كاتب محتوى عربي', co: 'محتوى وتسويق', type: 'part', typeT: 'جزئي', level: 'mid', levelT: 'متوسط', pay: '$600 – $1,000 / شهر',
      tasks: ['كتابة 4 مقالات شهريًا', 'مراجعة نصوص الصفحات التعريفية', 'الالتزام بدليل الأسلوب'],
      need: ['عين على النص العربي', 'قدرة على تبسيط الموضوعات التقنية', 'تسليم في المواعيد'] },
    { id: 'j4', t: 'مدير مشاريع', co: 'عمليات', type: 'full', typeT: 'دوام كامل', level: 'senior', levelT: 'خبير', pay: '$2,400 – $3,400 / شهر',
      tasks: ['إدارة 4 مشاريع في نفس الوقت', 'جدول تسليم واضح لكل عميل', 'مراجعة النطاق قبل أي إضافة'],
      need: ['خبرة 4 سنين في إدارة مشاريع رقمية', 'كتابة واضحة في التحديثات', 'قرار سريع مبني على أرقام'] },
    { id: 'j5', t: 'محلل بيانات', co: 'فريق منتجات', type: 'remote', typeT: 'عن بعد', level: 'mid', levelT: 'متوسط', pay: '$1,500 – $2,200 / شهر',
      tasks: ['بناء تقارير استخدام شهرية', 'مراجعة مسارات الزوار', 'اقتراح تجارب تحسين'],
      need: ['SQL كويس', 'قراءة الأرقام وشرحها لغير المتخصصين', 'دقة في التنظيف'] },
    { id: 'j6', t: 'مساعد دعم عملاء', co: 'دعم', type: 'part', typeT: 'جزئي', level: 'junior', levelT: 'مبتدئ', pay: '$500 – $800 / شهر',
      tasks: ['الرد على أسئلة العملاء من مركز المساعدة', 'تصنيف الأسئلة المتكررة', 'تحديث مقالات المساعدة'],
      need: ['أسلوب كتابة ودود ومختصر', 'صبر في المتابعة', 'معرفة بأدوات التذاكر (ميزة)'] }
  ];

  var state = { type: 'all', level: 'all', q: '', open: null };

  function norm(s) { return (s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }

  function match(j) {
    if (state.type !== 'all' && j.type !== state.type) return false;
    if (state.level !== 'all' && j.level !== state.level) return false;
    if (state.q) {
      var n = norm(state.q);
      var hay = norm(j.t + ' ' + j.co + ' ' + j.tasks.join(' ') + ' ' + j.need.join(' '));
      if (hay.indexOf(n) < 0) return false;
    }
    return true;
  }

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function payHtml(p) {
    var parts = String(p).split(' / ');
    return '<bdi dir="ltr">' + parts[0] + '</bdi>' + (parts[1] ? ' / ' + parts[1] : '');
  }

  function jobHtml(j) {
    return '<details class="job" data-id="' + j.id + '"' + (state.open === j.id ? ' open' : '') + '>' +
      '<summary><span class="jt">' + j.t + '</span>' +
      '<span class="jpay">' + payHtml(j.pay) + '</span>' +
      '<span class="jm">' + j.co + '</span>' +
      '<span class="jtags"><span class="tag">' + j.typeT + '</span><span class="tag lvl">' + j.levelT + '</span></span></summary>' +
      '<div class="jbody">' +
      '<h4>المهام</h4><ul>' + j.tasks.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h4>المتطلبات</h4><ul>' + j.need.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="japply"><button type="button" class="btn" data-apply="' + j.id + '">قدّم على الشاغر</button><small>الرد خلال 7 أيام.</small></div>' +
      '</div></details>';
  }

  function render() {
    var list = JOBS.filter(match);
    $('list').innerHTML = list.map(jobHtml).join('');
    $('empty').hidden = list.length > 0;
    $('resultLine').textContent = list.length
      ? plural(list.length, 'شاغر مطابق', 'شاغرين مطابقين', 'شواغر مطابقة') + ' للفلتر الحالي'
      : 'مفيش شاغر مطابق';
    $('openCount').textContent = JOBS.length;
  }

  function syncEcho() {
    var job = JOBS.filter(function (j) { return j.id === state.open; })[0];
    if (job) {
      $('fRole').value = job.t + ' — ' + job.co;
      $('pickEcho').textContent = 'الشاغر المفتوح: ' + job.t + ' في ' + job.co + '.';
    } else {
      $('fRole').value = '';
      $('pickEcho').textContent = 'مفيش شاغر مفتوح. افتح أي شاغر من فوق وهيتكتب هنا لوحده.';
    }
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    render();
    syncEcho();

    document.querySelectorAll('.fbtn[data-type]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.fbtn[data-type]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        state.type = b.getAttribute('data-type');
        render();
      });
    });

    document.querySelectorAll('.fbtn[data-level]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.fbtn[data-level]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        state.level = b.getAttribute('data-level');
        render();
      });
    });

    $('q').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });

    $('resetF').addEventListener('click', function () {
      state.type = 'all'; state.level = 'all'; state.q = ''; $('q').value = '';
      document.querySelectorAll('.fbtn').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-type') === 'all' || x.getAttribute('data-level') === 'all'); });
      render();
    });

    $('list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-apply]');
      if (!b) return;
      e.preventDefault();
      state.open = b.getAttribute('data-apply');
      syncEcho();
      $('apply').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('fName').focus({ preventScroll: true });
    });

    $('list').addEventListener('toggle', function (e) {
      var d = e.target.closest('details.job');
      if (!d) return;
      if (d.open) { state.open = d.getAttribute('data-id'); }
      else if (state.open === d.getAttribute('data-id')) { state.open = null; }
      syncEcho();
    }, true);

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
      if (!validContact(contact.value)) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا تقديمك' + ($('fRole').value ? ' على «' + $('fRole').value.split(' — ')[0] + '»' : '') + '. هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
