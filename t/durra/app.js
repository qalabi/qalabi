(function () {
  'use strict';
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var DOW = ['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
  var ROOMS = [
    { name: 'قاعة دُرة الصغيرة', seats: 'حتى 80 مقعد', base: 680 },
    { name: 'قاعة دُرة الكبيرة', seats: 'حتى 220 مقعد', base: 1240 },
    { name: 'القاعة الكبيرة + الضيافة', seats: 'حتى 220 مقعد', base: 1860 }
  ];
  var SLOTS = ['فترة مسائية · 5 م – 11 م', 'فترتان · 1 م – 11 م'];
  var RATES = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };
  var TODAY = new Date(2026, 11, 9);
  var state = { y: 2026, m: 11, sel: null, cur: 'USD' };

  var $ = function (id) { return document.getElementById(id); };
  var daysEl = $('days');

  function hash(y, m, d) {
    var n = (y * 372 + (m + 1) * 31 + d) % 97;
    return n;
  }
  function isBooked(y, m, d) {
    var h = hash(y, m, d);
    return h % 7 === 0 || h % 11 === 0;
  }
  function dayInfo(y, m, d) {
    var h = hash(y, m, d);
    var room = ROOMS[h % 3];
    var dow = new Date(y, m, d).getDay();
    var weekend = (dow === 5 || dow === 6);
    var price = Math.round(room.base * (weekend ? 1.18 : 1));
    return { room: room.name, seats: room.seats, slot: SLOTS[h % 2], price: price, booked: isBooked(y, m, d) };
  }
  function money(usd) {
    var v = usd * RATES[state.cur];
    var r = state.cur === 'USD' ? Math.round(v) : Math.round(v / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }
  function fmt(y, m, d) { return d + ' ' + MONTHS[m] + ' ' + y; }

  function renderDow() {
    $('dow').innerHTML = DOW.map(function (x) { return '<span>' + x + '</span>'; }).join('');
  }

  function render() {
    $('monthLabel').textContent = MONTHS[state.m] + ' ' + state.y;
    var first = new Date(state.y, state.m, 1);
    // week starts Saturday: JS getDay 6=Sat
    var lead = (first.getDay() + 1) % 7;
    var total = new Date(state.y, state.m + 1, 0).getDate();
    var html = '';
    for (var i = 0; i < lead; i++) html += '<button class="empty" type="button" tabindex="-1" aria-hidden="true"></button>';
    for (var d = 1; d <= total; d++) {
      var info = dayInfo(state.y, state.m, d);
      var cls = 'day';
      if (info.booked) cls += ' booked';
      if (state.sel && state.sel.y === state.y && state.sel.m === state.m && state.sel.d === d) cls += ' sel';
      if (state.y === TODAY.getFullYear() && state.m === TODAY.getMonth() && d === TODAY.getDate()) cls += ' today';
      html += '<button class="' + cls + '" type="button" data-d="' + d + '" aria-label="' + fmt(state.y, state.m, d) + '">' + d + '</button>';
    }
    daysEl.innerHTML = html;
    renderPanel();
  }

  function renderPanel() {
    var s = state.sel;
    if (!s) {
      $('dpDate').textContent = 'اختار يوم من التقويم';
      $('dpStatus').textContent = '—';
      $('dpRoom').textContent = '—';
      $('dpSeats').textContent = '—';
      $('dpSlot').textContent = '—';
      $('dpPrice').textContent = '—';
      $('pickEcho').textContent = 'مفيش يوم مختار لسه.';
      $('fDate').value = '';
      return;
    }
    var info = dayInfo(s.y, s.m, s.d);
    $('dpDate').textContent = fmt(s.y, s.m, s.d);
    $('dpStatus').textContent = info.booked ? 'محجوز' : 'متاح';
    $('dpStatus').style.color = info.booked ? '#f0b9b2' : '#bfe6c8';
    $('dpRoom').textContent = info.room;
    $('dpSeats').textContent = info.seats;
    $('dpSlot').textContent = info.slot;
    $('dpPrice').textContent = money(info.price);
    $('dpNote').textContent = info.booked
      ? 'اليوم ده محجوز في التقويم التجريبي. اختار يوم تاني، أو ابعت طلبك ونشوف أقرب بديل.'
      : 'السعر أمثلة تحريرية بالدولار، والسعر النهائي بيتأكد مع القاعة.';
    $('pickEcho').textContent = 'اختيارك: ' + fmt(s.y, s.m, s.d) + ' — ' + info.room + (info.booked ? ' (محجوز في التقويم)' : '');
    $('fDate').value = fmt(s.y, s.m, s.d);
  }

  daysEl.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-d]');
    if (!b) return;
    state.sel = { y: state.y, m: state.m, d: parseInt(b.getAttribute('data-d'), 10) };
    render();
  });
  $('prev').addEventListener('click', function () {
    state.m--; if (state.m < 0) { state.m = 11; state.y--; } render();
  });
  $('next').addEventListener('click', function () {
    state.m++; if (state.m > 11) { state.m = 0; state.y++; } render();
  });
  $('cur').addEventListener('change', function (e) {
    state.cur = e.target.value; renderPanel();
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
    if (!name.value.trim()) {
      name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return;
    }
    if (!validContact(contact.value.trim())) {
      contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return;
    }
    msg.textContent = 'بنبعت طلبك…';
    $('submitBtn').disabled = true;
    setTimeout(function () {
      $('submitBtn').disabled = false;
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك' + (state.sel ? ' ليوم ' + fmt(state.sel.y, state.sel.m, state.sel.d) : '') + '. هنرد عليك على نفس الوسيلة.';
      form.reset();
      renderPanel();
    }, 500);
  });

  renderDow();
  render();
})();
