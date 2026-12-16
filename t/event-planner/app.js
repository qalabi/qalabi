(function () {
  'use strict';

  var R = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };

  var PRESETS = [
    { n: 'استقبال الضيوف', m: 30, c: 0 },
    { n: 'كلمة قصيرة', m: 15, c: 0 },
    { n: 'عرض فيديو', m: 10, c: 80 },
    { n: 'عشاء', m: 60, c: 0 },
    { n: 'توزيع الهدايا', m: 20, c: 120 },
    { n: 'فقرة موسيقية', m: 25, c: 250 },
    { n: 'جلسة تصوير', m: 40, c: 180 },
    { n: 'توزيع الكيك', m: 15, c: 60 }
  ];

  var state = {
    cur: 'USD',
    start: '19:00',
    items: [
      { id: 1, n: 'استقبال الضيوف', m: 30, c: 0 },
      { id: 2, n: 'كلمة قصيرة', m: 15, c: 0 },
      { id: 3, n: 'عرض فيديو', m: 10, c: 80 },
      { id: 4, n: 'عشاء', m: 60, c: 0 },
      { id: 5, n: 'توزيع الهدايا', m: 20, c: 120 }
    ],
    nextId: 6,
    dragId: null
  };

  var $ = function (id) { return document.getElementById(id); };

  function money(v) {
    var x = v * R[state.cur];
    var r = state.cur === 'USD' ? Math.round(x) : Math.round(x / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }

  function toMin(hhmm) {
    var p = (hhmm || '19:00').split(':');
    return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
  }

  function hhmm(mins) {
    var m = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' + h : h) + ':' + (mm < 10 ? '0' + mm : mm);
  }

  function dur(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h && m) return h + ' س ' + m + ' د';
    if (h) return h + ' ساعة';
    return m + ' دقيقة';
  }

  function schedule() {
    var t = toMin(state.start), out = [];
    state.items.forEach(function (it) {
      var s = t, e = t + Math.max(1, it.m);
      out.push({ id: it.id, start: s, end: e });
      t = e;
    });
    return out;
  }

  function render() {
    var times = schedule();
    $('items').innerHTML = state.items.map(function (it, i) {
      var t = times[i];
      return '<li class="item" data-id="' + it.id + '" draggable="true">' +
        '<button class="grip" type="button" aria-label="اسحب لترتيب ' + it.n + '">⋮⋮</button>' +
        '<span class="iName">' + it.n + '</span>' +
        '<span class="iTime">' + hhmm(t.start) + ' – ' + hhmm(t.end) + '</span>' +
        '<input class="iMins" type="number" min="1" max="240" step="5" value="' + it.m + '" aria-label="مدة ' + it.n + ' بالدقايق">' +
        '<span class="iCost">' + (it.c ? money(it.c) : '—') + '</span>' +
        '<span class="iBtns">' +
          '<button type="button" data-up="' + it.id + '" aria-label="طلّع ' + it.n + '">▲</button>' +
          '<button type="button" data-down="' + it.id + '" aria-label="نزّل ' + it.n + '">▼</button>' +
          '<button type="button" class="del" data-del="' + it.id + '" aria-label="امسح ' + it.n + '">✕</button>' +
        '</span>' +
        '</li>';
    }).join('');

    var total = state.items.reduce(function (a, b) { return a + Math.max(1, b.m); }, 0);
    var cost = state.items.reduce(function (a, b) { return a + b.c; }, 0);
    var end = toMin(state.start) + total;

    $('sCount').textContent = state.items.length === 1 ? 'فقرة واحدة' : (state.items.length === 2 ? 'فقرتين' : state.items.length + ' فقرات');
    $('sDur').textContent = total ? dur(total) : '—';
    $('sStart').textContent = hhmm(toMin(state.start));
    $('sEnd').textContent = total ? hhmm(end) : '—';
    $('sCost').textContent = money(cost);
    $('boardMeta').textContent = state.items.length ? 'النهاية ' + hhmm(end) + ' · ' + dur(total) : 'مفيش فقرات';

    var plan = state.items.map(function (it, i) {
      return hhmm(times[i].start) + '–' + hhmm(times[i].end) + ' ' + it.n;
    }).join(' · ');
    $('fPlan').value = plan;
    $('pickEcho').textContent = state.items.length
      ? 'البرنامج: ' + state.items.length + ' فقرات، من ' + hhmm(toMin(state.start)) + ' لـ ' + hhmm(end) + ' — ' + money(cost) + ' تقديري.'
      : 'لسه مفيش برنامج — رتّب فقرة أو اتنين من فوق.';
  }

  function renderQuick() {
    $('quick').innerHTML = PRESETS.map(function (p, i) {
      return '<button type="button" data-preset="' + i + '">+ ' + p.n + ' · ' + p.m + ' د</button>';
    }).join('');
  }

  function move(id, dir) {
    var i = state.items.findIndex(function (x) { return x.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= state.items.length) return;
    var t = state.items[i]; state.items[i] = state.items[j]; state.items[j] = t;
    render();
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderQuick();
    render();

    $('start').addEventListener('change', function (e) {
      state.start = e.target.value || '19:00';
      render();
    });

    $('items').addEventListener('click', function (e) {
      var up = e.target.closest('button[data-up]');
      var dn = e.target.closest('button[data-down]');
      var del = e.target.closest('button[data-del]');
      if (up) move(Number(up.getAttribute('data-up')), -1);
      if (dn) move(Number(dn.getAttribute('data-down')), 1);
      if (del) {
        state.items = state.items.filter(function (x) { return x.id !== Number(del.getAttribute('data-del')); });
        render();
      }
    });

    $('items').addEventListener('input', function (e) {
      var inp = e.target.closest('.iMins');
      if (!inp) return;
      var li = inp.closest('.item');
      var id = Number(li.getAttribute('data-id'));
      var it = state.items.find(function (x) { return x.id === id; });
      if (!it) return;
      var v = Math.max(1, Math.min(240, Number(inp.value) || 1));
      it.m = v;
      render();
    });

    /* drag to reorder */
    $('items').addEventListener('dragstart', function (e) {
      var li = e.target.closest('.item');
      if (!li) return;
      state.dragId = Number(li.getAttribute('data-id'));
      li.classList.add('drag');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', String(state.dragId)); } catch (err) {}
    });
    $('items').addEventListener('dragend', function (e) {
      var li = e.target.closest('.item');
      if (li) li.classList.remove('drag');
      [].forEach.call(document.querySelectorAll('.item.over'), function (x) { x.classList.remove('over'); });
    });
    $('items').addEventListener('dragover', function (e) {
      var li = e.target.closest('.item');
      if (!li || state.dragId === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      [].forEach.call(document.querySelectorAll('.item.over'), function (x) { x.classList.remove('over'); });
      li.classList.add('over');
    });
    $('items').addEventListener('drop', function (e) {
      var li = e.target.closest('.item');
      if (!li || state.dragId === null) return;
      e.preventDefault();
      var targetId = Number(li.getAttribute('data-id'));
      var from = state.items.findIndex(function (x) { return x.id === state.dragId; });
      var to = state.items.findIndex(function (x) { return x.id === targetId; });
      if (from < 0 || to < 0 || from === to) return;
      var moved = state.items.splice(from, 1)[0];
      state.items.splice(to, 0, moved);
      state.dragId = null;
      render();
    });

    $('addBtn').addEventListener('click', function () {
      var v = $('newItem').value.trim();
      if (!v) { $('newItem').focus(); return; }
      state.items.push({ id: state.nextId++, n: v, m: 20, c: 0 });
      $('newItem').value = '';
      render();
    });

    $('newItem').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('addBtn').click(); }
    });

    $('quick').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-preset]');
      if (!b) return;
      var p = PRESETS[Number(b.getAttribute('data-preset'))];
      state.items.push({ id: state.nextId++, n: p.n, m: p.m, c: p.c });
      render();
    });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      render();
    });

    $('go').addEventListener('click', function () {
      document.getElementById('ask').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { $('fName').focus(); }, 500);
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!state.items.length) {
        msg.className = 'msg err';
        msg.textContent = 'ضيف فقرة واحدة على الأقل للبرنامج.';
        document.getElementById('plan').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (!name.value.trim()) {
        name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return;
      }
      if (!validContact(contact.value)) {
        contact.classList.add('bad'); msg.className = 'msg err';
        msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return;
      }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة نراجع البرنامج والميعاد.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
