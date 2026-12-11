(function () {
  'use strict';

  var WORKS = [
    { t: 'طقم أكواب سيراميك', k: 'منتجات', d: 'خلفية لون واحد وإضاءة ناعمة', tone: 't1' },
    { t: 'عطر — عبوة زجاج', k: 'منتجات', d: 'انعكاس على سطح داكن', tone: 't2' },
    { t: 'تفاصيل فستان', k: 'أعراس', d: 'لقطات قريبة للتفاصيل', tone: 't3' },
    { t: 'قاعة قبل الحفل', k: 'أعراس', d: 'إضاءة دافئة وتفاصيل الزينة', tone: 't1' },
    { t: 'بورتريه استوديو', k: 'بورتريه', d: 'خلفية رمادية وضوء جانبي', tone: 't2' },
    { t: 'بورتريه نهاري', k: 'بورتريه', d: 'ضوء طبيعي من الشباك', tone: 't4' },
    { t: 'تغطية مؤتمر', k: 'مناسبات', d: 'منصة وجمهور ولقطات جانبية', tone: 't5' },
    { t: 'حفل تخرّج', k: 'مناسبات', d: 'لقطات جماعية وتفاصيل الشهادات', tone: 't6' }
  ];

  var FEATURES = [
    { k: 'hours', l: 'مدة الجلسة' },
    { k: 'edited', l: 'صور معدّلة' },
    { k: 'delivery', l: 'التسليم الأول' },
    { k: 'backdrops', l: 'خلفيات' },
    { k: 'prints', l: 'نسخ مطبوعة' },
    { k: 'retouch', l: 'تنقيح إضافي' }
  ];

  var PACKS = [
    { id: 'short', name: 'جلسة قصيرة', desc: 'لقطعة أو قطعتين، أو بورتريه واحد.', price: 90,
      hours: 'ساعة واحدة', edited: '12 صورة', delivery: '48 ساعة', backdrops: 'خلفية واحدة', prints: '3 نسخ', retouch: '5 صور' },
    { id: 'half', name: 'نص يوم', desc: 'لمجموعة منتجات أو جلسة عائلية.', price: 180,
      hours: '3 ساعات', edited: '35 صورة', delivery: '48 ساعة', backdrops: 'خلفيتان', prints: '8 نسخ', retouch: '12 صورة' },
    { id: 'full', name: 'يوم كامل', desc: 'لمناسبة أو تغطية يوم كامل.', price: 320,
      hours: '8 ساعات', edited: '80 صورة', delivery: '72 ساعة', backdrops: 'ثلاث خلفيات', prints: '20 نسخة', retouch: '30 صورة' }
  ];

  var RATES = { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, SAR: 3.75 };
  var SYM = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ' };
  var KINDS = ['الكل', 'منتجات', 'أعراس', 'بورتريه', 'مناسبات'];

  var state = { kind: 'الكل', cur: 'USD', picked: [], lbIndex: -1, lbList: [] };

  var $ = function (id) { return document.getElementById(id); };

  function money(usd) {
    var v = usd * RATES[state.cur];
    var r = state.cur === 'USD' ? Math.round(v) : Math.round(v / 5) * 5;
    return SYM[state.cur] + r.toLocaleString('en-US');
  }

  /* ---------- gallery ---------- */
  function shown() {
    return state.kind === 'الكل' ? WORKS : WORKS.filter(function (w) { return w.k === state.kind; });
  }

  function buildFilters() {
    $('filters').innerHTML = KINDS.map(function (k) {
      return '<button type="button" data-k="' + k + '"' + (k === state.kind ? ' class="on"' : '') + '>' + k + '</button>';
    }).join('');
  }

  function renderGallery() {
    var list = shown();
    $('gallery').innerHTML = list.map(function (w, i) {
      return '<button class="tile" type="button" data-i="' + i + '">' +
        '<span class="tileArt ' + w.tone + '"></span>' +
        '<span class="tileBody"><b>' + w.t + '</b><span>' + w.k + ' · ' + w.d + '</span></span>' +
        '</button>';
    }).join('');
    $('galleryEmpty').hidden = list.length > 0;
    state.lbList = list;
  }

  /* ---------- lightbox ---------- */
  var lastFocus = null;

  function openLb(i) {
    state.lbIndex = i;
    lastFocus = document.activeElement;
    paintLb();
    $('lb').hidden = false;
    document.body.style.overflow = 'hidden';
    $('lbClose').focus();
  }

  function paintLb() {
    var list = state.lbList;
    var w = list[state.lbIndex];
    if (!w) return;
    $('lbArt').className = 'lbArt ' + w.tone;
    $('lbTitle').textContent = w.t;
    $('lbMeta').textContent = w.k + ' · ' + w.d;
    $('lbCount').textContent = (state.lbIndex + 1) + ' من ' + list.length;
  }

  function stepLb(d) {
    var n = state.lbList.length;
    state.lbIndex = (state.lbIndex + d + n) % n;
    paintLb();
  }

  function closeLb() {
    $('lb').hidden = true;
    document.body.style.overflow = '';
    state.lbIndex = -1;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- packs + compare ---------- */
  function renderPacks() {
    $('packGrid').innerHTML = PACKS.map(function (p) {
      var on = state.picked.indexOf(p.id) >= 0;
      return '<article class="pack' + (on ? ' on' : '') + '" data-id="' + p.id + '">' +
        '<h3>' + p.name + '</h3>' +
        '<p class="pdesc">' + p.desc + '</p>' +
        '<p class="price">' + money(p.price) + '<small>تقديري</small></p>' +
        '<ul>' +
          '<li>' + p.hours + '</li>' +
          '<li>' + p.edited + ' معدّلة</li>' +
          '<li>تسليم ' + p.delivery + '</li>' +
        '</ul>' +
        '<label class="cmpPick"><input type="checkbox" data-id="' + p.id + '"' + (on ? ' checked' : '') + '> ضيف للمقارنة</label>' +
        '</article>';
    }).join('');
  }

  function renderCompare() {
    var out = $('cmpOut');
    if (state.picked.length === 0) {
      out.innerHTML = '<p class="cmpHint">علّم على باقة أو اتنين من فوق، والجدول هيظهر هنا بالبنود والفروق.</p>';
      return;
    }
    var chosen = state.picked.map(function (id) {
      return PACKS.filter(function (p) { return p.id === id; })[0];
    });
    var head = '<tr><th>البند</th>' + chosen.map(function (p) { return '<th>' + p.name + ' · ' + money(p.price) + '</th>'; }).join('') + '</tr>';
    var diffCount = 0;
    var rows = FEATURES.map(function (f) {
      var vals = chosen.map(function (p) { return p[f.k]; });
      var differs = vals.length === 2 && vals[0] !== vals[1];
      if (differs) diffCount++;
      return '<tr' + (differs ? ' class="diff"' : '') + '><td class="lbl">' + f.l + '</td>' +
        vals.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>';
    }).join('');
    out.innerHTML = '<table class="cmp"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table>' +
      (chosen.length === 2 ? '<p class="diffNote">' + (diffCount === 1 ? 'بند واحد بيختلف' : diffCount + ' بنود بتختلف') + ' — الصفوف الملوّنة هي الفرق.</p>' : '');
  }

  function renderEcho() {
    var el = $('pickEcho');
    if (!state.picked.length) {
      el.textContent = 'مفيش باقة مختارة لسه — تقدر تختار من فوق.';
      return;
    }
    var names = state.picked.map(function (id) {
      return PACKS.filter(function (p) { return p.id === id; })[0].name;
    });
    el.textContent = 'الباقة المختارة: ' + names.join(' + ') + '. لو حابب نأكدها معاك، ابعتها في الفورم تحت.';
  }

  /* ---------- form ---------- */
  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    buildFilters();
    renderGallery();
    renderPacks();
    renderCompare();
    $('statShots').textContent = String(WORKS.length);

    $('filters').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (!b) return;
      state.kind = b.getAttribute('data-k');
      buildFilters();
      renderGallery();
    });

    $('gallery').addEventListener('click', function (e) {
      var b = e.target.closest('.tile');
      if (!b) return;
      openLb(Number(b.getAttribute('data-i')));
    });

    $('lbClose').addEventListener('click', closeLb);
    $('lbPrev').addEventListener('click', function () { stepLb(-1); });
    $('lbNext').addEventListener('click', function () { stepLb(1); });
    $('lb').addEventListener('click', function (e) { if (e.target === $('lb')) closeLb(); });

    document.addEventListener('keydown', function (e) {
      if ($('lb').hidden) return;
      if (e.key === 'Escape') { closeLb(); }
      else if (e.key === 'ArrowLeft') { stepLb(1); }
      else if (e.key === 'ArrowRight') { stepLb(-1); }
    });

    $('packGrid').addEventListener('change', function (e) {
      var cb = e.target.closest('input[type=checkbox]');
      if (!cb) return;
      var id = cb.getAttribute('data-id');
      var i = state.picked.indexOf(id);
      if (cb.checked) {
        if (i < 0) state.picked.push(id);
        if (state.picked.length > 2) {
          var dropped = state.picked.shift();
          var dc = $('packGrid').querySelector('.pack[data-id="' + dropped + '"]');
          if (dc) {
            dc.classList.remove('on');
            var db = dc.querySelector('input[type=checkbox]');
            if (db) db.checked = false;
          }
        }
      } else if (i >= 0) {
        state.picked.splice(i, 1);
      }
      var card = cb.closest('.pack');
      if (card) card.classList.toggle('on', cb.checked);
      renderCompare();
      renderEcho();
    });

    $('cur').addEventListener('change', function (e) {
      state.cur = e.target.value;
      renderPacks();
      renderCompare();
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad');
      contact.classList.remove('bad');
      if (!name.value.trim()) {
        name.classList.add('bad');
        msg.className = 'msg err';
        msg.textContent = 'اكتب اسمك.';
        name.focus();
        return;
      }
      if (!validContact(contact.value)) {
        contact.classList.add('bad');
        msg.className = 'msg err';
        msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.';
        contact.focus();
        return;
      }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا طلبك. هنرد عليك على نفس الوسيلة نأكد التاريخ.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
