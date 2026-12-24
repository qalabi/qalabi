(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var DATA = {
    month: {
      label: 'آخر شهر', prev: 'الشهر اللي قبله',
      kpis: {
        visits: { now: 18400, prev: 16200 },
        orders: { now: 742, prev: 690 },
        aov: { now: 46.5, prev: 44.2 }
      },
      labels: ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'],
      weights: [0.22, 0.26, 0.24, 0.28],
      channels: [
        { n: 'بحث عضوي', visits: 7200, orders: 268 },
        { n: 'سوشيال', visits: 5100, orders: 214 },
        { n: 'إعلانات', visits: 3600, orders: 152 },
        { n: 'بريد', visits: 1600, orders: 78 },
        { n: 'مباشر', visits: 900, orders: 30 }
      ]
    },
    quarter: {
      label: 'آخر ربع', prev: 'الربع اللي قبله',
      kpis: {
        visits: { now: 54100, prev: 49800 },
        orders: { now: 2160, prev: 2240 },
        aov: { now: 45.8, prev: 43.9 }
      },
      labels: ['الشهر 1', 'الشهر 2', 'الشهر 3'],
      weights: [0.30, 0.33, 0.37],
      channels: [
        { n: 'بحث عضوي', visits: 21400, orders: 812 },
        { n: 'سوشيال', visits: 14600, orders: 598 },
        { n: 'إعلانات', visits: 11200, orders: 486 },
        { n: 'بريد', visits: 4600, orders: 198 },
        { n: 'مباشر', visits: 2300, orders: 66 }
      ]
    },
    year: {
      label: 'آخر سنة', prev: 'السنة اللي قبلها',
      kpis: {
        visits: { now: 212000, prev: 188000 },
        orders: { now: 8600, prev: 7400 },
        aov: { now: 44.9, prev: 42.1 }
      },
      labels: ['الربع 1', 'الربع 2', 'الربع 3', 'الربع 4'],
      weights: [0.22, 0.25, 0.26, 0.27],
      channels: [
        { n: 'بحث عضوي', visits: 86000, orders: 3440 },
        { n: 'سوشيال', visits: 54000, orders: 2180 },
        { n: 'إعلانات', visits: 44000, orders: 1860 },
        { n: 'بريد', visits: 19000, orders: 820 },
        { n: 'مباشر', visits: 9000, orders: 300 }
      ]
    }
  };

  var state = { p: 'month' };

  function money(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  function iso(t) { return '\u2066' + t + '\u2069'; }
  function money2(n) {
    return '$' + n.toFixed(2);
  }
  function num(n) {
    return Math.round(n).toLocaleString('en-US');
  }
  function pct(n) {
    return (Math.round(n * 10) / 10).toFixed(1) + '%';
  }
  function delta(now, prev) {
    if (!prev) return { v: 0, cls: 'flat', txt: '—' };
    var d = (now - prev) / prev * 100;
    var cls = d > 0.05 ? 'up' : (d < -0.05 ? 'down' : 'flat');
    var arrow = d > 0.05 ? '▲' : (d < -0.05 ? '▼' : '·');
    return { v: d, cls: cls, txt: arrow + ' ' + (Math.round(Math.abs(d) * 10) / 10).toFixed(1) + '%' };
  }

  function renderKpis() {
    var d = DATA[state.p];
    var k = d.kpis;
    var orders = k.orders.now;
    var visits = k.visits.now;
    var conv = visits ? orders / visits * 100 : 0;
    var prevConv = k.visits.prev ? k.orders.prev / k.visits.prev * 100 : 0;

    var cards = [
      { k: 'الزيارات', v: num(visits), d: delta(visits, k.visits.prev) },
      { k: 'الطلبات', v: num(orders), d: delta(orders, k.orders.prev) },
      { k: 'معدّل التحويل', v: pct(conv), d: delta(conv, prevConv) },
      { k: 'متوسط الطلب', v: money2(k.aov.now), d: delta(k.aov.now, k.aov.prev) }
    ];

    var box = $('kpis');
    box.innerHTML = '';
    cards.forEach(function (c) {
      var el = document.createElement('div');
      el.className = 'kpi';
      var kk = document.createElement('span'); kk.className = 'k'; kk.textContent = c.k;
      var vv = document.createElement('span'); vv.className = 'v';
      var bdi = document.createElement('bdi'); bdi.setAttribute('dir', 'ltr'); bdi.textContent = c.v;
      vv.appendChild(bdi);
      var dd = document.createElement('span'); dd.className = 'd ' + c.d.cls;
      dd.textContent = c.d.txt + ' عن الفترة السابقة';
      el.appendChild(kk); el.appendChild(vv); el.appendChild(dd);
      box.appendChild(el);
    });

    $('periodLine').textContent = 'الفترة: ' + d.label + ' · مقارنة مع ' + d.prev;
  }

  /* كل أرقام الرسم بتتولّد من مصدر واحد: الطلبات × متوسط الطلب.
     الإجمالي = مجموع نفس الأعمدة، وأعلى فترة = أكبر عمود فيهم. */
  function revenueSeries() {
    var d = DATA[state.p];
    var total = Math.round(d.kpis.orders.now * d.kpis.aov.now);
    var n = d.labels.length;
    var acc = 0;
    var series = d.labels.map(function (l, i) {
      var v;
      if (i === n - 1) {
        v = total - acc; /* الباقي في آخر عمود عشان المجموع يطابق الإجمالي بالظبط */
      } else {
        v = Math.round(total * d.weights[i]);
        acc += v;
      }
      return { l: l, v: v };
    });
    return { series: series, total: total };
  }

  function renderChart() {
    var r = revenueSeries();
    var d = DATA[state.p];
    var series = r.series;
    var max = Math.max.apply(null, series.map(function (s) { return s.v; }));
    var min = Math.min.apply(null, series.map(function (s) { return s.v; }));
    var total = series.reduce(function (a, s) { return a + s.v; }, 0);

    var ch = $('chart');
    ch.innerHTML = '';
    var ax = $('axis');
    ax.innerHTML = '';

    series.forEach(function (s) {
      var b = document.createElement('div');
      b.className = 'b';
      var em = document.createElement('em');
      em.textContent = num(s.v);
      var bar = document.createElement('span');
      /* 88% سقف عشان الملصق يلاقي مكان فوق العمود */
      bar.style.height = (s.v / max * 88).toFixed(2) + '%';
      bar.title = s.l + ': ' + money(s.v);
      b.appendChild(em); b.appendChild(bar);
      ch.appendChild(b);

      var lb = document.createElement('span');
      lb.textContent = s.l;
      ax.appendChild(lb);
    });

    $('chartTotal').textContent = money(total);
    $('chartNote').textContent = series.length + ' فترات · أعلى فترة ' + iso(money(max)) + ' · أقل فترة ' + iso(money(min));
    $('stBars').textContent = series.length;
    return r;
  }

  function renderChannels() {
    var d = DATA[state.p];
    var totalVisits = d.channels.reduce(function (a, c) { return a + c.visits; }, 0);
    var tb = $('chanBody');
    tb.innerHTML = '';
    d.channels.forEach(function (c) {
      var share = totalVisits ? c.visits / totalVisits * 100 : 0;
      var conv = c.visits ? c.orders / c.visits * 100 : 0;
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td data-l="القناة"><b>' + c.n + '</b></td>' +
        '<td data-l="زيارات" class="num">' + num(c.visits) + '</td>' +
        '<td data-l="طلبات" class="num">' + num(c.orders) + '</td>' +
        '<td data-l="تحويل" class="num"><bdi dir="ltr">' + pct(conv) + '</bdi></td>' +
        '<td data-l="المساهمة"><span class="share"><span class="track"><i style="width:' + Math.round(share) + '%"></i></span><b>' + Math.round(share) + '%</b></span></td>';
      tb.appendChild(tr);
    });
    $('stChan').textContent = d.channels.length;
    $('stCards').textContent = 4;
  }

  function renderAll() {
    renderKpis(); renderChart(); renderChannels();
    Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-p') === state.p));
    });
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderAll();
    $('dash').addEventListener('click', function (e) {
      var b = e.target.closest('.seg button');
      if (!b) return;
      state.p = b.getAttribute('data-p');
      renderAll();
    });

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
