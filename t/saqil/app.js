(function () {
  'use strict';

  var COLORS = [
    { k: 'night', name: 'أسود ليلي', hex: '#111417', base: 1450 },
    { k: 'pearl', name: 'أبيض لؤلؤي', hex: '#e9e6df', base: 1490 },
    { k: 'sand', name: 'رملي صحراوي', hex: '#c9ab7c', base: 1470 },
    { k: 'wine', name: 'نبيتي عميق', hex: '#6d1f2b', base: 1520 },
    { k: 'teal', name: 'أزرق بترولي', hex: '#1d4b52', base: 1520 },
    { k: 'silver', name: 'فضي معدني', hex: '#9aa2a9', base: 1560 }
  ];
  var FINISHES = [
    { k: 'gloss', name: 'لامع', mult: 1, days: 2 },
    { k: 'matte', name: 'مطفي', mult: 1.15, days: 3 },
    { k: 'metal', name: 'معدني', mult: 1.3, days: 3 }
  ];
  var SIZES = [
    { k: 's', name: 'صغيرة', mult: 1 },
    { k: 'm', name: 'متوسطة', mult: 1.12 },
    { k: 'l', name: 'كبيرة', mult: 1.25 }
  ];
  var RATES = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };

  var state = { color: COLORS[0], finish: FINISHES[0], size: SIZES[0], cur: 'USD' };

  var $ = function (id) { return document.getElementById(id); };
  var colorsEl = $('colors'), finEl = $('finishes'), szEl = $('sizes');

  function money(usd) {
    var v = usd * RATES[state.cur];
    var rounded = state.cur === 'USD' ? Math.round(v) : Math.round(v / 5) * 5;
    return SYM[state.cur] + rounded.toLocaleString('en-US');
  }

  function build() {
    COLORS.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw' + (i === 0 ? ' on' : '');
      b.style.background = c.hex;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      b.setAttribute('data-k', c.k);
      b.title = c.name;
      b.innerHTML = '<span>' + c.name + '</span>';
      colorsEl.appendChild(b);
    });
    FINISHES.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fin' + (i === 0 ? ' on' : '');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      b.setAttribute('data-k', f.k);
      b.textContent = f.name;
      finEl.appendChild(b);
    });
  }

  function price() {
    return Math.round(state.color.base * state.finish.mult * state.size.mult);
  }

  function render() {
    var p = price();
    var days = state.finish.days;
    var label = state.color.name + ' · ' + state.finish.name;
    $('shell').setAttribute('fill', state.color.hex);
    $('glass').setAttribute('fill', state.finish.k === 'matte' ? '#20252b' : '#1b1f24');
    $('shine').setAttribute('opacity', state.finish.k === 'gloss' ? '.85' : state.finish.k === 'metal' ? '.55' : '.15');
    $('stageName').textContent = label;
    $('pickName').textContent = state.color.name;
    $('price').textContent = money(p);
    $('price2').textContent = money(p);
    $('days').textContent = days === 1 ? 'يوم' : days === 2 ? 'يومان' : days + ' أيام';
    $('days2').textContent = $('days').textContent;
    $('pickEcho').textContent = 'اختيارك الحالي: ' + state.color.name + ' · ' + state.finish.name + ' · ' + state.size.name;
    $('fNote').placeholder = 'الاختيار: ' + state.color.name + ' · ' + state.finish.name + ' · ' + state.size.name;
  }

  function pick(group, btn) {
    Array.prototype.forEach.call(group.children, function (c) {
      c.classList.remove('on');
      c.setAttribute('aria-checked', 'false');
    });
    btn.classList.add('on');
    btn.setAttribute('aria-checked', 'true');
    var k = btn.getAttribute('data-k');
    if (group === colorsEl) state.color = COLORS.filter(function (c) { return c.k === k; })[0];
    if (group === finEl) state.finish = FINISHES.filter(function (f) { return f.k === k; })[0];
    if (group === szEl) state.size = SIZES.filter(function (s) { return s.k === k; })[0];
    render();
  }

  build();

  colorsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.sw');
    if (b) pick(colorsEl, b);
  });
  finEl.addEventListener('click', function (e) {
    var b = e.target.closest('.fin');
    if (b) pick(finEl, b);
  });
  szEl.addEventListener('click', function (e) {
    var b = e.target.closest('.sz');
    if (b) pick(szEl, b);
  });
  $('cur').addEventListener('change', function (e) {
    state.cur = e.target.value;
    render();
  });

  // accordion
  var acc = $('acc');
  acc.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var panel = btn.nextElementSibling;
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    panel.style.maxHeight = open ? '0px' : panel.scrollHeight + 'px';
  });

  // form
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
      name.classList.add('bad');
      msg.className = 'msg err';
      msg.textContent = 'اكتب اسمك.';
      name.focus();
      return;
    }
    if (!validContact(contact.value.trim())) {
      contact.classList.add('bad');
      msg.className = 'msg err';
      msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.';
      contact.focus();
      return;
    }
    msg.textContent = 'بنبعت طلبك…';
    var btn = $('submitBtn');
    btn.disabled = true;
    setTimeout(function () {
      btn.disabled = false;
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك: ' + state.color.name + ' · ' + state.finish.name + '. هنرد عليك على نفس الوسيلة.';
      form.reset();
      render();
    }, 500);
  });

  render();
})();
