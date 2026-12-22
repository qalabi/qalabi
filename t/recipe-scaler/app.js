(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var RECIPES = [
    {
      id: 'lentil', name: 'شوربة عدس', base: 4, time: '35 دقيقة',
      ings: [
        { n: 'عدس أحمر', q: 300, u: 'جم' },
        { n: 'بصل', q: 1, u: 'حبة' },
        { n: 'جزر', q: 2, u: 'حبة' },
        { n: 'زيت زيتون', q: 2, u: 'ملعقة' },
        { n: 'كمون', q: 1, u: 'ملعقة صغيرة' },
        { n: 'ماء', q: 1, u: 'لتر' },
        { n: 'ملح', q: 1, u: 'ملعقة صغيرة' }
      ],
      steps: [
        { t: 'اغسل العدس', d: 'اغسل العدس الأحمر بماء بارد لحد ما الماء يصفى.' },
        { t: 'شوّح البصل', d: 'شوّح البصل في زيت الزيتون على نار متوسطة لحد ما يبقى شفاف.' },
        { t: 'ضيف الجزر والعدس', d: 'ضيف الجزر والعدس على البصل، وحرّك دقيقة واحدة.' },
        { t: 'ضيف الماء', d: 'ضيف الماء والكمون، وسيبهم على نار هادية.' },
        { t: 'اضرب الشوربة', d: 'اضرب الشوربة لحد ما تبقى ناعمة، وضيف الملح في الآخر.' }
      ]
    },
    {
      id: 'rice', name: 'أرز بالخضار', base: 4, time: '30 دقيقة',
      ings: [
        { n: 'أرز بسمتي', q: 350, u: 'جم' },
        { n: 'ماء', q: 600, u: 'مل' },
        { n: 'بازلاء', q: 150, u: 'جم' },
        { n: 'جزر', q: 2, u: 'حبة' },
        { n: 'زيت', q: 3, u: 'ملعقة' },
        { n: 'ملح', q: 1, u: 'ملعقة صغيرة' }
      ],
      steps: [
        { t: 'اغسل الأرز', d: 'اغسل الأرز مرتين وانقعه عشر دقايق.' },
        { t: 'سخّن الزيت', d: 'سخّن الزيت في حلة واسعة على نار متوسطة.' },
        { t: 'ضيف الخضار', d: 'ضيف الجزر والبازلاء وحرّك دقيقتين.' },
        { t: 'ضيف الأرز والماء', d: 'ضيف الأرز والماء والملح، وغطّي الحلة.' },
        { t: 'سيبها تهدى', d: 'سيبها على نار هادية لحد ما الماء يتشرب، وبعدين سيبها خمس دقايق قبل التقديم.' }
      ]
    },
    {
      id: 'cake', name: 'كيك لوز', base: 8, time: '50 دقيقة',
      ings: [
        { n: 'دقيق لوز', q: 200, u: 'جم' },
        { n: 'سكر', q: 150, u: 'جم' },
        { n: 'بيض', q: 4, u: 'حبة' },
        { n: 'زبدة', q: 120, u: 'جم' },
        { n: 'بيكنج باودر', q: 1, u: 'ملعقة صغيرة' },
        { n: 'فانيلا', q: 1, u: 'ملعقة صغيرة' }
      ],
      steps: [
        { t: 'سخّن الفرن', d: 'سخّن الفرن على حرارة متوسطة، ودهّن القالب.' },
        { t: 'اخفق البيض والسكر', d: 'اخفق البيض مع السكر لحد ما اللون يفتح.' },
        { t: 'ضيف الزبدة', d: 'ضيف الزبدة السايحة والفانيلا واخفق شوية.' },
        { t: 'ضيف النواشف', d: 'ضيف دقيق اللوز والبيكنج باودر، وحرّك بهدوء.' },
        { t: 'اخبز', d: 'اسكب الخليط في القالب واخبزه لحد ما عود خشب يطلع نضيف.' }
      ]
    }
  ];

  var state = { r: 0, servings: 4, done: {} };

  function recipe() { return RECIPES[state.r]; }

  function fmt(v) {
    if (v >= 20) return String(Math.round(v));
    var q = Math.round(v * 4) / 4;
    var whole = Math.floor(q);
    var frac = q - whole;
    var map = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    if (frac === 0) return String(whole);
    if (whole === 0) return map[frac];
    return whole + map[frac];
  }

  function factor() { return state.servings / recipe().base; }

  function renderTabs() {
    var t = $('tabs');
    t.innerHTML = '';
    RECIPES.forEach(function (r, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(i === state.r));
      b.textContent = r.name;
      b.addEventListener('click', function () {
        state.r = i;
        state.servings = r.base;
        state.done = {};
        renderAll();
      });
      t.appendChild(b);
    });
  }

  function renderHead() {
    var r = recipe();
    $('rName').textContent = r.name;
    $('rSub').textContent = 'وقت التحضير ' + r.time + ' · ' + r.steps.length + ' خطوات';
    $('servings').textContent = state.servings;
    $('baseLine').textContent = 'الأساس ' + r.base + ' أفراد';
    $('stServings').textContent = state.servings;
    $('stItems').textContent = r.ings.length;
    $('stRecipes').textContent = RECIPES.length;
  }

  function renderIngs() {
    var r = recipe(), f = factor();
    var ul = $('ings');
    ul.innerHTML = '';
    r.ings.forEach(function (g) {
      var li = document.createElement('li');
      if (f !== 1) li.className = 'scaled';
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = g.n;
      var amt = document.createElement('span');
      amt.className = 'amt';
      var v = document.createElement('span');
      v.setAttribute('dir', 'ltr');
      v.textContent = fmt(g.q * f);
      var u = document.createElement('span');
      u.className = 'unit';
      u.textContent = g.u;
      amt.appendChild(v); amt.appendChild(u);
      li.appendChild(nm); li.appendChild(amt);
      ul.appendChild(li);
    });
    $('resultLine').textContent = state.servings + ' أفراد · ' + r.ings.length + ' مقادير محسوبة من أساس ' + r.base;
  }

  function renderShop() {
    var r = recipe();
    var ol = $('shopList');
    ol.innerHTML = '';
    var done = 0;
    r.ings.forEach(function (g, i) {
      var li = document.createElement('li');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = 'chk' + i;
      cb.checked = !!state.done[r.id + i];
      if (cb.checked) { li.className = 'done'; done++; }
      cb.addEventListener('change', function () {
        if (cb.checked) state.done[r.id + i] = true; else delete state.done[r.id + i];
        renderShop();
      });
      var lab = document.createElement('label');
      lab.setAttribute('for', 'chk' + i);
      lab.textContent = g.n;
      li.appendChild(cb); li.appendChild(lab);
      ol.appendChild(li);
    });
    $('shopDone').textContent = done;
    $('shopTotal').textContent = r.ings.length;
    $('shopBar').style.width = Math.round(done / r.ings.length * 100) + '%';
  }

  function renderSteps() {
    var ol = $('stepList');
    ol.innerHTML = '';
    recipe().steps.forEach(function (s) {
      var li = document.createElement('li');
      var wrap = document.createElement('div');
      var b = document.createElement('b');
      b.textContent = s.t;
      var p = document.createElement('p');
      p.textContent = s.d;
      wrap.appendChild(b); wrap.appendChild(p);
      li.appendChild(wrap);
      ol.appendChild(li);
    });
  }

  function renderAll() { renderTabs(); renderHead(); renderIngs(); renderShop(); renderSteps(); }

  function listText() {
    var r = recipe(), f = factor();
    var lines = [r.name + ' — ' + state.servings + ' أفراد'];
    r.ings.forEach(function (g) { lines.push('- ' + g.n + ': ' + fmt(g.q * f) + ' ' + g.u); });
    return lines.join('\n');
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderAll();

    $('plus').addEventListener('click', function () {
      if (state.servings >= 12) return;
      state.servings++; renderHead(); renderIngs();
    });
    $('minus').addEventListener('click', function () {
      if (state.servings <= 1) return;
      state.servings--; renderHead(); renderIngs();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.qbtn'), function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-mult');
        var base = recipe().base;
        var next = m === 'reset' ? base : Math.round(state.servings * parseFloat(m));
        state.servings = Math.min(12, Math.max(1, next));
        renderHead(); renderIngs();
      });
    });

    $('copyBtn').addEventListener('click', function () {
      var msg = $('copyMsg');
      var text = listText();
      function ok() { msg.className = 'msg ok'; msg.textContent = 'اتنسخت. جاهزة تلزقها في أي مكان.'; }
      function bad() { msg.className = 'msg err'; msg.textContent = 'المتصفح رفض النسخ. علّم على المقادير بإيدك.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok).catch(bad);
      } else { bad(); }
    });

    $('resetShop').addEventListener('click', function () {
      state.done = {}; renderShop();
      var msg = $('copyMsg'); msg.className = 'msg'; msg.textContent = '';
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
