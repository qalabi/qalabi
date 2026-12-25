/* سَكينة — template behaviour */
(function () {
  'use strict';

  /* ---------- single source of product data ---------- */
  var PRODUCTS = [
    { id: 'suhub', name: 'سُحُب', for: 'للي بينام على جنبه وعايز سطح طري',
      firm: 'طرية', firmKey: 'soft', height: 24, layers: '4 طبقات', tone: ['#8ea0bd', '#54688c', '#3d4f70', '#2c3a56'],
      pos: ['side'], sizes: { '90': 690, '140': 790, '180': 890, '200': 990 } },
    { id: 'watad', name: 'وَتَد', for: 'للي بينام على ظهره أو بيغيّر وضعه',
      firm: 'متوسطة', firmKey: 'medium', height: 26, layers: '5 طبقات', tone: ['#a9b7cf', '#6b7fa4', '#4a5f86', '#2f3f5e'],
      pos: ['back', 'side'], sizes: { '90': 820, '140': 940, '180': 1060, '200': 1180 } },
    { id: 'hajar', name: 'حَجَر', for: 'للي بينام على بطنه وعايز سطح ثابت',
      firm: 'ثابتة', firmKey: 'firm', height: 28, layers: '6 طبقات', tone: ['#b6c0cf', '#7d8ca3', '#56637d', '#333d51'],
      pos: ['front', 'back'], sizes: { '90': 960, '140': 1090, '180': 1240, '200': 1380 } }
  ];
  var SIZES = [['90', 'مفرد 90×190'], ['140', 'مزدوج 140×200'], ['180', 'كينج 180×200'], ['200', 'كينج كبير 200×200']];
  var SIZE_LABEL = {};
  for (var si = 0; si < SIZES.length; si++) SIZE_LABEL[SIZES[si][0]] = SIZES[si][1];

  /* ---------- currency ---------- */
  var RATES = { USD: [1, '$'], EUR: [0.92, '€'], GBP: [0.79, '£'], AED: [3.67, 'AED '], SAR: [3.75, 'SAR '] };
  var cur = 'USD';
  function money(usd) {
    var r = RATES[cur] || RATES.USD;
    return '\u2066' + r[1] + Math.round(usd * r[0]).toLocaleString('en-US') + '\u2069';
  }
  function priceFrom(p) {
    var min = Infinity;
    for (var k in p.sizes) if (p.sizes[k] < min) min = p.sizes[k];
    return min;
  }
  function repaint() {
    var nodes = document.querySelectorAll('[data-usd]');
    for (var i = 0; i < nodes.length; i++) {
      var v = parseFloat(nodes[i].getAttribute('data-usd'));
      if (isFinite(v)) nodes[i].textContent = money(v);
    }
    var bs = document.querySelectorAll('.cur-b');
    for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-pressed', bs[j].getAttribute('data-cur') === cur ? 'true' : 'false');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.cur-b') : null;
    if (!b) return;
    cur = b.getAttribute('data-cur') || 'USD';
    repaint();
  });

  /* ---------- product art ---------- */
  function art(p) {
    var t = p.tone;
    return '<svg viewBox="0 0 320 200" aria-hidden="true">' +
      '<rect x="24" y="96" width="272" height="58" rx="10" fill="' + t[3] + '"/>' +
      '<rect x="24" y="88" width="272" height="14" rx="7" fill="' + t[2] + '"/>' +
      '<rect x="24" y="76" width="272" height="14" rx="7" fill="' + t[1] + '"/>' +
      '<rect x="24" y="64" width="272" height="14" rx="7" fill="' + t[0] + '"/>' +
      '<rect x="16" y="60" width="288" height="10" rx="5" fill="#e9e2d3"/>' +
      '<rect x="30" y="154" width="16" height="26" rx="4" fill="#22304a"/>' +
      '<rect x="274" y="154" width="16" height="26" rx="4" fill="#22304a"/></svg>';
  }

  /* ---------- cards + table ---------- */
  var cards = document.getElementById('cards');
  if (cards) {
    var html = '';
    for (var i = 0; i < PRODUCTS.length; i++) {
      var p = PRODUCTS[i];
      html += '<article class="card">' + art(p) +
        '<h3>' + p.name + '</h3><p class="for">' + p.for + '</p>' +
        '<p class="price"><span data-usd="' + priceFrom(p) + '"></span></p>' +
        '<p class="meta">' + p.firm + ' · ارتفاع ' + p.height + ' سم · ' + p.layers + '</p>' +
        '<a class="btn btn-g" href="#form">استفسر</a></article>';
    }
    cards.innerHTML = html;
  }
  var tbody = document.querySelector('#tbl tbody');
  if (tbody) {
    var rows = '';
    for (var k = 0; k < PRODUCTS.length; k++) {
      var q = PRODUCTS[k];
      var sz = [];
      for (var s2 = 0; s2 < SIZES.length; s2++) sz.push(SIZES[s2][1]);
      rows += '<tr>' +
        '<td data-l="المرتبة">' + q.name + '</td>' +
        '<td data-l="الصلابة">' + q.firm + '</td>' +
        '<td data-l="الارتفاع">' + q.height + ' سم</td>' +
        '<td data-l="الطبقات">' + q.layers + '</td>' +
        '<td data-l="المقاسات">' + sz.length + ' مقاسات</td>' +
        '<td data-l="يبدأ من"><span data-usd="' + priceFrom(q) + '"></span></td>' +
        '</tr>';
    }
    tbody.innerHTML = rows;
  }

  /* ---------- quiz ---------- */
  var QS = [
    { id: 'pos', title: 'بتنام على أي وضع أكتر؟', hint: 'ده بيحدد درجة الصلابة الأنسب.',
      opts: [['side', 'على الجنب', 'كتف وفخذ محتاجين مساحة'], ['back', 'على الضهر', 'سطح مستوي مع دعم خفيف'],
             ['front', 'على البطن', 'سطح ثابت يمنع الغرق'], ['mixed', 'بتغيّر وضعك', 'حل وسط يرضي الحالات']] },
    { id: 'firm', title: 'إيه الصلابة اللي تفضّلها؟', hint: 'لو مش متأكد، اختار «مش متأكد» وإحنا نرجّح.',
      opts: [['soft', 'طرية', 'تغرق فيها شوية'], ['medium', 'متوسطة', 'وسط بين الاتنين'],
             ['firm', 'ثابتة', 'سطح صلب تحتك'], ['any', 'مش متأكد', 'سيبها علينا']] },
    { id: 'size', title: 'محتاج أي مقاس؟', hint: 'السعر بيتغيّر مع المقاس.',
      opts: [['90', 'مفرد', 'شخص واحد'], ['140', 'مزدوج', 'شخصين'], ['180', 'كينج', 'مساحة أوسع'], ['200', 'كينج كبير', 'أوسع مقاس']] },
    { id: 'budget', title: 'ميزانيتك للمقاس ده؟', hint: 'السعر النهائي يظهر في الترشيح.',
      opts: [['700', 'حتى 700 دولار', ''], ['900', 'حتى 900 دولار', ''], ['1200', 'حتى 1,200 دولار', ''], ['0', 'مفتوحة', '']] }
  ];
  var ans = {};
  var step = 0;
  var qBox = document.getElementById('quizBox');
  var qTitle = document.getElementById('qTitle');
  var qHint = document.getElementById('qHint');
  var qOpts = document.getElementById('qOpts');
  var qStep = document.getElementById('qStep');
  var qFill = document.getElementById('qFill');
  var qErr = document.getElementById('qErr');
  var qBack = document.getElementById('qBack');
  var qNext = document.getElementById('qNext');
  var result = document.getElementById('result');

  function renderQ() {
    if (!qBox) return;
    var q = QS[step];
    qStep.textContent = 'سؤال ' + (step + 1) + ' من ' + QS.length;
    qFill.style.width = Math.round(((step + 1) / QS.length) * 100) + '%';
    qTitle.textContent = q.title;
    qHint.textContent = q.hint || '';
    var h = '';
    for (var i = 0; i < q.opts.length; i++) {
      var o = q.opts[i];
      h += '<button type="button" class="q-opt" data-v="' + o[0] + '" aria-pressed="' + (ans[q.id] === o[0] ? 'true' : 'false') + '">' +
        '<b>' + o[1] + '</b>' + (o[2] ? '<span>' + o[2] + '</span>' : '') + '</button>';
    }
    qOpts.innerHTML = h;
    qBack.disabled = step === 0;
    qNext.disabled = !ans[q.id];
    qNext.textContent = step === QS.length - 1 ? 'شوف الترشيح' : 'التالي';
    qErr.textContent = '';
  }

  function pick() {
    var best = null, bestScore = -99;
    for (var i = 0; i < PRODUCTS.length; i++) {
      var p = PRODUCTS[i], sc = 0;
      if (ans.pos && p.pos.indexOf(ans.pos) > -1) sc += 2;
      if (ans.pos === 'mixed') sc += 1;
      if (ans.firm && ans.firm !== 'any' && p.firmKey === ans.firm) sc += 3;
      if (ans.firm === 'any') sc += 1;
      var price = p.sizes[ans.size] || priceFrom(p);
      if (ans.budget && ans.budget !== '0') {
        if (price <= Number(ans.budget)) sc += 2; else sc -= 4;
      }
      if (sc > bestScore) { bestScore = sc; best = p; }
    }
    return best || PRODUCTS[0];
  }

  function showResult() {
    var p = pick();
    var price = p.sizes[ans.size] || priceFrom(p);
    var reasons = [];
    reasons.push('صلابة ' + p.firm + (ans.firm === 'any' ? ' كحل وسط' : ' زي اللي اخترتها'));
    var posLabel = { side: 'الجنب', back: 'الضهر', front: 'البطن', mixed: 'تغيير الوضع' }[ans.pos] || '';
    reasons.push('مناسبة للنوم على ' + posLabel);
    reasons.push('مقاس ' + SIZE_LABEL[ans.size] + ' متاح');
    if (ans.budget && ans.budget !== '0') {
      reasons.push(price <= Number(ans.budget) ? 'السعر داخل الميزانية اللي حددتها' : 'السعر أعلى من الميزانية — ممكن تنزل مقاس أو صلابة أطرى');
    }
    document.getElementById('resName').textContent = p.name;
    document.getElementById('resFor').textContent = p.for;
    var pr = document.getElementById('resPrice');
    pr.textContent = '';
    pr.setAttribute('data-usd', String(price));
    pr.textContent = money(price);
    var why = document.getElementById('resWhy');
    why.innerHTML = reasons.map(function (r) { return '<li>' + r + '</li>'; }).join('');
    var artEl = document.getElementById('resArt');
    if (artEl) artEl.parentNode.innerHTML = art(p);
    var model = document.getElementById('f-model');
    if (model) {
      for (var i = 0; i < model.options.length; i++) if (model.options[i].value === p.name) model.selectedIndex = i;
    }
    var sizeSel = document.getElementById('f-size');
    if (sizeSel) {
      for (var j = 0; j < sizeSel.options.length; j++) if (sizeSel.options[j].text === SIZE_LABEL[ans.size]) sizeSel.selectedIndex = j;
    }
    result.hidden = false;
    if (result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (qOpts) {
    qOpts.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.q-opt') : null;
      if (!b) return;
      ans[QS[step].id] = b.getAttribute('data-v');
      var all = qOpts.querySelectorAll('.q-opt');
      for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-pressed', all[i] === b ? 'true' : 'false');
      qNext.disabled = false;
      qErr.textContent = '';
    });
    qNext.addEventListener('click', function () {
      if (!ans[QS[step].id]) { qErr.textContent = 'اختر إجابة الأول'; return; }
      if (step < QS.length - 1) { step++; renderQ(); }
      else showResult();
    });
    qBack.addEventListener('click', function () {
      if (step > 0) { step--; renderQ(); }
    });
    var restart = document.getElementById('qRestart');
    if (restart) restart.addEventListener('click', function () {
      ans = {}; step = 0; result.hidden = true; renderQ();
      qBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    renderQ();
  }

  /* ---------- inquiry form ---------- */
  var modelSel = document.getElementById('f-model');
  if (modelSel) {
    for (var mi = 0; mi < PRODUCTS.length; mi++) {
      var op = document.createElement('option');
      op.value = PRODUCTS[mi].name; op.textContent = PRODUCTS[mi].name;
      modelSel.appendChild(op);
    }
  }

  var form = document.getElementById('inq');
  var state = document.getElementById('formState');
  var sendBtn = document.getElementById('sendBtn');

  function wrapOf(el) { return el ? el.closest('.field') : null; }
  function errOf(el) { return el ? document.querySelector('.err[data-for="' + el.id + '"]') : null; }
  function setErr(el, msg) {
    var w = wrapOf(el), p = errOf(el);
    if (w) w.classList.toggle('bad', !!msg);
    if (p) p.textContent = msg || '';
  }
  function contactOk(v) {
    if (v.length < 5) return 'اكتب بريدًا أو رقمًا صحيحًا';
    if (v.indexOf('@') > -1) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'البريد مش مكتمل';
    return v.replace(/[^\d]/g, '').length >= 7 ? '' : 'الرقم قصير';
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('f-name'), contact = document.getElementById('f-contact'),
          model = document.getElementById('f-model'), size = document.getElementById('f-size');
      var first = null;
      if (!name.value.trim() || name.value.trim().length < 2) { setErr(name, 'اكتب الاسم'); first = first || name; } else setErr(name, '');
      var cm = contactOk(contact.value.trim());
      if (cm) { setErr(contact, cm); first = first || contact; } else setErr(contact, '');
      if (!model.value) { setErr(model, 'اختر المرتبة'); first = first || model; } else setErr(model, '');
      if (!size.value) { setErr(size, 'اختر المقاس'); first = first || size; } else setErr(size, '');
      if (first) { if (state) { state.className = 'formstate'; state.textContent = ''; } first.focus(); return; }
      sendBtn.disabled = true; sendBtn.textContent = 'جارٍ التسجيل…';
      if (state) { state.className = 'formstate loading'; state.textContent = 'لحظة…'; }
      window.setTimeout(function () {
        sendBtn.disabled = false; sendBtn.textContent = 'أرسل الاستفسار';
        if (state) {
          state.className = 'formstate ok';
          state.textContent = 'تم تسجيل الاستفسار في العرض التجريبي — مفيش إرسال فعلي. في النسخة الحقيقية يوصل الطلب لفريق سَكينة على وسيلة التواصل المكتوبة.';
        }
        form.reset();
      }, 750);
    });
    var watched = ['f-name', 'f-contact', 'f-model', 'f-size'];
    for (var wi = 0; wi < watched.length; wi++) {
      (function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var clear = function () { if (wrapOf(el) && wrapOf(el).classList.contains('bad')) setErr(el, ''); };
        el.addEventListener('input', clear);
        el.addEventListener('change', clear);
      })(watched[wi]);
    }
  }

  repaint();
})();
