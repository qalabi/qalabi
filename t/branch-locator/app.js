(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  /* 0 = الأحد … 6 = السبت. null = مقفول */
  var HOURS = [[10, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 23], [14, 22]];
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  var BRANCHES = [
    { id: 'b1', n: 'فرع الرياض — العليا', city: 'الرياض', addr: 'طريق العليا العام، مقابل الحديقة', phone: '+966 11 000 1234', svc: ['استقبال', 'مواعيد', 'دفع بالبطاقة'] },
    { id: 'b2', n: 'فرع الرياض — النرجس', city: 'الرياض', addr: 'شارع النرجس، مبنى 12', phone: '+966 11 000 5678', svc: ['استقبال', 'مواعيد'] },
    { id: 'b3', n: 'فرع دبي — المرة', city: 'دبي', addr: 'شارع المرة، برج 3، الدور الأول', phone: '+971 4 000 1122', svc: ['استقبال', 'مواعيد', 'دفع بالبطاقة'] },
    { id: 'b4', n: 'فرع الدوحة — الوعب', city: 'الدوحة', addr: 'منطقة الوعب، شارع 22', phone: '+974 4000 3344', svc: ['استقبال', 'مواعيد'] },
    { id: 'b5', n: 'فرع عمّان — عبدون', city: 'عمّان', addr: 'شارع عبدون، عمارة 7', phone: '+962 6 000 7788', svc: ['استقبال', 'دفع بالبطاقة'] },
    { id: 'b6', n: 'فرع الكويت — السالمية', city: 'الكويت', addr: 'شارع سالم المبارك، الدور الأرضي', phone: '+965 2000 9911', svc: ['استقبال', 'مواعيد'] }
  ];

  var state = { city: 'all', q: '', openOnly: false, picked: null };

  function norm(s) { return (s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function todayIdx() { return new Date().getDay(); }

  function isOpen() {
    var h = HOURS[todayIdx()];
    if (!h) return false;
    var m = nowMin();
    return m >= h[0] * 60 && m < h[1] * 60;
  }

  function fmt(h) { return '<bdi dir="ltr">' + h[0] + ':00 – ' + h[1] + ':00</bdi>'; }

  function match(b) {
    if (state.city !== 'all' && b.city !== state.city) return false;
    if (state.openOnly && !isOpen()) return false;
    if (state.q) {
      var n = norm(state.q);
      if (norm(b.n + ' ' + b.addr + ' ' + b.city).indexOf(n) < 0) return false;
    }
    return true;
  }

  function renderCities() {
    var cities = [];
    BRANCHES.forEach(function (b) { if (cities.indexOf(b.city) < 0) cities.push(b.city); });
    $('city').innerHTML = '<option value="all">كل المدن</option>' + cities.map(function (c) {
      return '<option value="' + c + '">' + c + '</option>';
    }).join('');
  }

  function renderList() {
    var list = BRANCHES.filter(match);
    var open = isOpen();
    $('branches').innerHTML = list.map(function (b) {
      return '<article class="br">' +
        '<div class="brHead"><h3>' + b.n + '</h3><span class="badge ' + (open ? 'open' : 'closed') + '">' + (open ? 'مفتوح دلوقتي' : 'مقفول دلوقتي') + '</span></div>' +
        '<p class="addr">' + b.addr + '</p>' +
        '<div class="row"><span>اليوم: <b>' + fmt(HOURS[todayIdx()]) + '</b></span><span>هاتف: <b dir="ltr">' + b.phone + '</b></span></div>' +
        '<div class="svc">' + b.svc.map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div>' +
        '<button class="btn small" type="button" data-pick="' + b.id + '">احجز في الفرع ده</button>' +
        '</article>';
    }).join('');
    $('empty').hidden = list.length > 0;
    $('resultLine').textContent = list.length
      ? plural(list.length, 'فرع مطابق', 'فرعين مطابقين', 'فروع مطابقة') + ' للفلتر الحالي'
      : 'مفيش فرع مطابق';
    $('stCount').textContent = BRANCHES.length;
    $('stOpen').textContent = open ? 'مفتوح' : 'مقفول';
  }

  function renderHero() {
    $('heroHours').innerHTML = [
      ['السبت – الخميس', fmt([9, 22])],
      ['الجمعة', fmt([14, 22])]
    ].map(function (r) { return '<li><span>' + r[0] + '</span><b>' + r[1] + '</b></li>'; }).join('');
    var d = new Date();
    $('nowLine').textContent = 'النهارده ' + DAYS[d.getDay()] + ' — الفرع ' + (isOpen() ? 'مفتوح دلوقتي' : 'مقفول دلوقتي') + '.';
  }

  function renderHoursGrid() {
    var t = todayIdx();
    $('hoursGrid').innerHTML = DAYS.map(function (d, i) {
      return '<div class="hr' + (i === t ? ' today' : '') + '"><b>' + d + '</b><span>' + fmt(HOURS[i]) + '</span></div>';
    }).join('');
  }

  function syncEcho() {
    var b = BRANCHES.filter(function (x) { return x.id === state.picked; })[0];
    if (b) {
      $('fBranch').value = b.n;
      $('pickEcho').textContent = 'الفرع المختار: ' + b.n + ' — ' + b.addr;
    } else {
      $('fBranch').value = '';
      $('pickEcho').textContent = 'مفيش فرع مختار. اضغط «احجز في الفرع ده» على أي فرع.';
    }
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderCities(); renderHero(); renderList(); renderHoursGrid(); syncEcho();

    $('city').addEventListener('change', function (e) { state.city = e.target.value; renderList(); });
    $('q').addEventListener('input', function (e) { state.q = e.target.value.trim(); renderList(); });
    $('openNow').addEventListener('change', function (e) { state.openOnly = e.target.checked; renderList(); });

    $('resetF').addEventListener('click', function () {
      state.city = 'all'; state.q = ''; state.openOnly = false;
      $('city').value = 'all'; $('q').value = ''; $('openNow').checked = false;
      renderList();
    });

    $('branches').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-pick]');
      if (!b) return;
      state.picked = b.getAttribute('data-pick');
      syncEcho();
      $('book').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('fName').focus({ preventScroll: true });
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
      if (!validContact(contact.value)) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلب الحجز' + ($('fBranch').value ? ' في «' + $('fBranch').value + '»' : '') + '. هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
