(function () {
  'use strict';

  var COURTS = ['ملعب 1', 'ملعب 2', 'ملعب 3'];
  var HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  var OFF = 18, PEAK = 26;
  var RATES = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };
  var WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  var state = { day: 0, picked: [], cur: 'USD' };

  var $ = function (id) { return document.getElementById(id); };

  function days() {
    var out = [], base = new Date();
    for (var i = 0; i < 7; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      out.push({
        i: i,
        label: i === 0 ? 'اليوم' : (i === 1 ? 'بكرة' : WEEK[d.getDay()]),
        sub: d.getDate() + '/' + (d.getMonth() + 1),
        friday: d.getDay() === 5
      });
    }
    return out;
  }
  var DAYS = days();

  function booked(d, c, h) {
    if (d === 0 && h < 10) return true;
    return ((d * 7 + c * 5 + h * 3) % 7) < 2;
  }

  function isPeak(d, h) {
    return h >= 17 || DAYS[d].friday;
  }

  function price(d, h) { return isPeak(d, h) ? PEAK : OFF; }

  function money(usd) {
    var v = usd * RATES[state.cur];
    var r = state.cur === 'USD' ? Math.round(v) : Math.round(v / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }

  function hm(h) { return (h < 10 ? '0' + h : h) + ':00'; }

  function key(c, h) { return c + '-' + h; }

  function isPicked(c, h) { return state.picked.indexOf(key(c, h)) >= 0; }

  function renderDays() {
    $('days').innerHTML = DAYS.map(function (d) {
      return '<button type="button" role="tab" data-d="' + d.i + '"' + (d.i === state.day ? ' class="on"' : '') +
        ' aria-selected="' + (d.i === state.day) + '">' + d.label + '<small>' + d.sub + '</small></button>';
    }).join('');
  }

  function renderHead() {
    $('hoursHead').innerHTML = HOURS.map(function (h) { return '<span>' + hm(h) + '</span>'; }).join('');
  }

  function renderGrid() {
    $('grid').innerHTML = COURTS.map(function (c, ci) {
      var cells = HOURS.map(function (h) {
        var b = booked(state.day, ci, h);
        var p = isPicked(ci, h);
        var cls = 'cell' + (b ? ' booked' : (p ? ' picked' : ''));
        return '<button type="button" class="' + cls + '" data-c="' + ci + '" data-h="' + h + '"' +
          (b ? ' disabled aria-disabled="true"' : '') +
          ' aria-pressed="' + p + '" aria-label="' + hm(h) + (b ? ' محجوز' : '') + '" title="' + (b ? 'محجوز' : hm(h) + ' — ' + money(price(state.day, h))) + '">' +
          (b ? '<span aria-hidden="true">×</span>' : (p ? '<span aria-hidden="true">✓</span>' : '')) + '</button>';
      }).join('');
      return '<div class="row"><span class="rowLbl">' + c + '</span><div class="cells">' + cells + '</div></div>';
    }).join('');
  }

  function pickedList() {
    return state.picked.map(function (k) {
      var parts = k.split('-');
      return { c: Number(parts[0]), h: Number(parts[1]) };
    }).sort(function (a, b) { return a.h - b.h || a.c - b.c; });
  }

  function renderSum() {
    var list = pickedList();
    $('sumDay').textContent = 'اليوم المختار: ' + DAYS[state.day].label + ' ' + DAYS[state.day].sub;
    if (!list.length) {
      $('sumList').innerHTML = '<li><span class="sl">مفيش ساعة مختارة — اضغط على أي خانة فاضية في الشبكة.</span></li>';
      $('sumCount').textContent = 'مفيش ساعة مختارة';
      $('sumTotal').textContent = '—';
      $('sumGo').disabled = true;
      $('fSlots').value = '';
      $('pickEcho').textContent = 'مفيش ساعات مختارة لسه — اختار من الشبكة فوق.';
      return;
    }
    var total = 0;
    $('sumList').innerHTML = list.map(function (it) {
      var p = price(state.day, it.h);
      total += p;
      return '<li><span class="sl">' + COURTS[it.c] + ' · <span dir="ltr">' + hm(it.h) + '</span>' +
        (isPeak(state.day, it.h) ? ' · ذروة' : '') + '</span>' +
        '<span class="sp">' + money(p) + '</span>' +
        '<button type="button" data-rm="' + key(it.c, it.h) + '" aria-label="إزالة الساعة">×</button></li>';
    }).join('');
    var n = list.length;
    $('sumCount').textContent = n === 1 ? 'ساعة واحدة' : (n === 2 ? 'ساعتين' : n + ' ساعات');
    $('sumTotal').textContent = money(total);
    $('sumGo').disabled = false;
    var echo = list.map(function (it) { return COURTS[it.c] + ' ' + hm(it.h); }).join(' · ');
    $('pickEcho').textContent = 'الحجز المختار: ' + echo + ' — ' + $('sumTotal').textContent + '.';
    $('fSlots').value = DAYS[state.day].label + ' ' + DAYS[state.day].sub + ' — ' + echo;
  }

  function renderRates() {
    document.querySelectorAll('.usd[data-usd]').forEach(function (s) {
      s.textContent = money(Number(s.getAttribute('data-usd')));
    });
  }

  function renderAll() {
    renderDays(); renderGrid(); renderSum(); renderRates();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderHead();
    renderAll();

    $('days').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]');
      if (!b) return;
      var d = Number(b.getAttribute('data-d'));
      if (d === state.day) return;
      state.day = d;
      state.picked = [];
      renderAll();
    });

    $('grid').addEventListener('click', function (e) {
      var b = e.target.closest('.cell');
      if (!b || b.disabled) return;
      var c = Number(b.getAttribute('data-c')), h = Number(b.getAttribute('data-h'));
      var k = key(c, h), i = state.picked.indexOf(k);
      var on;
      if (i >= 0) { state.picked.splice(i, 1); on = false; } else { state.picked.push(k); on = true; }
      b.classList.toggle('picked', on);
      b.setAttribute('aria-pressed', String(on));
      b.innerHTML = on ? '<span aria-hidden="true">✓</span>' : '';
      renderSum();
    });

    $('sumList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-rm]');
      if (!b) return;
      var k = b.getAttribute('data-rm'), i = state.picked.indexOf(k);
      if (i >= 0) state.picked.splice(i, 1);
      renderGrid(); renderSum();
    });

    $('sumGo').addEventListener('click', function () {
      document.getElementById('ask').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { $('fName').focus(); }, 500);
    });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      renderSum(); renderRates(); renderGrid();
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!state.picked.length) {
        msg.className = 'msg err';
        msg.textContent = 'اختار ساعة واحدة على الأقل من الشبكة فوق.';
        document.getElementById('book').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (!name.value.trim()) {
        name.classList.add('bad'); msg.className = 'msg err';
        msg.textContent = 'اكتب اسمك.'; name.focus(); return;
      }
      if (!validContact(contact.value)) {
        contact.classList.add('bad'); msg.className = 'msg err';
        msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return;
      }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة نأكد الملعب والساعة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
