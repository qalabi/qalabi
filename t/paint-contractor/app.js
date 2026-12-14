(function () {
  'use strict';

  var COLORS = [
    { n: 'عاجي دافئ', hex: '#efe6d5' },
    { n: 'رملي فاتح', hex: '#e2caa8' },
    { n: 'زيتوني هادي', hex: '#8d9a72' },
    { n: 'تركوازي باهت', hex: '#82a8a3' },
    { n: 'طيني دافئ', hex: '#b56a4a' },
    { n: 'رمادي دخاني', hex: '#9a9a94' }
  ];

  var ROOMS = [
    { n: 'صالة', floor: '#8a6b4f', sofa: '#5b5a55' },
    { n: 'غرفة نوم', floor: '#9a7c5c', sofa: '#6d6470' },
    { n: 'مطبخ', floor: '#7d7f78', sofa: '#4f5c58' }
  ];

  var RATES = [
    { n: 'دهان داخلي', inc: 'تأسيس بسيط + وجهين', usd: 3.2 },
    { n: 'معجون وتأسيس كامل', inc: 'معجون + صنفرة + أساس', usd: 5.5 },
    { n: 'دهان خارجي', inc: 'مقاوم للرطوبة + وجهين', usd: 4.4 },
    { n: 'ديكورات وورق حائط', inc: 'تنفيذ حسب التصميم', usd: 7 }
  ];

  var R = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };

  var state = { split: 50, color: 0, room: 0, cur: 'USD' };

  var $ = function (id) { return document.getElementById(id); };

  function money(usd) {
    var v = usd * R[state.cur];
    var s = v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return SYM[state.cur] + s;
  }

  function renderPalette() {
    $('palette').innerHTML = COLORS.map(function (c, i) {
      return '<button type="button" data-c="' + i + '" style="background:' + c.hex + '"' +
        (i === state.color ? ' class="on"' : '') +
        ' aria-label="' + c.n + '" aria-pressed="' + (i === state.color) + '"></button>';
    }).join('');
  }

  function renderRooms() {
    $('rooms').innerHTML = ROOMS.map(function (r, i) {
      return '<button type="button" data-r="' + i + '"' + (i === state.room ? ' class="on"' : '') + '>' + r.n + '</button>';
    }).join('');
  }

  function renderRates() {
    $('ratesBody').innerHTML = RATES.map(function (r) {
      return '<tr><td>' + r.n + '</td><td>' + r.inc + '</td><td>' + money(r.usd) + '</td></tr>';
    }).join('');
  }

  function paint() {
    var c = COLORS[state.color];
    $('afterWall').style.background = c.hex;
    $('pickNow').textContent = 'اللون المختار: ' + c.n;
    $('fColor').value = c.n;
    $('pickEcho').textContent = 'اللون المختار: ' + c.n + ' — ابعت طلب المعاينة ونأكد اللون على الحيطة.';
  }

  function splitTo(v) {
    state.split = Number(v);
    var after = $('roomAfter');
    after.style.clipPath = 'inset(0 ' + state.split + '% 0 0)';
    $('handle').style.insetInlineStart = 'calc(' + state.split + '% - 1px)';
  }

  function setRoom(i) {
    state.room = i;
    var r = ROOMS[i];
    var ba = $('ba');
    ba.style.setProperty('--floor', r.floor);
    ba.style.setProperty('--sofa', r.sofa);
    renderRooms();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderPalette(); renderRooms(); renderRates(); paint(); splitTo(state.split); setRoom(0);

    $('split').addEventListener('input', function (e) { splitTo(e.target.value); });

    $('palette').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]');
      if (!b) return;
      state.color = Number(b.getAttribute('data-c'));
      renderPalette(); paint();
    });

    $('rooms').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-r]');
      if (!b) return;
      setRoom(Number(b.getAttribute('data-r')));
    });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      renderRates();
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
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة نحدد ميعاد المعاينة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
