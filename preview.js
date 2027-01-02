/* معاينة سريعة داخل الصفحة: كل قالب بديمو حي، من غير ما تسيب الكتالوج.
   بتضيف زرار «معاينة سريعة» جانب «شاهد العرض التجريبي» في كل كارت فيه ديمو، وتفتح
   الديمو نفسه في إطار فوق الصفحة، بتبديل بين موبايل وديسكتوب.
   لو حاجة فشلت، الأزرار مش بتظهر والصفحة بتفضل شغالة زي ما هي. */
(function () {
  'use strict';

  var T = {
    ar: { btn: 'معاينة سريعة', title: 'معاينة سريعة', mobile: 'موبايل', desktop: 'ديسكتوب', open: 'افتح في تبويب', close: 'إغلاق', note: 'ده الديمو الحي نفسه، ليست صورة.' },
    en: { btn: 'Quick preview', title: 'Quick preview', mobile: 'Mobile', desktop: 'Desktop', open: 'Open in a tab', close: 'Close', note: 'This is the live demo itself, not a picture.' },
  };
  function ql(){ var l=(window.QB_LANG||window.__qlang||'ar').toLowerCase().slice(0,2); return l==='ar'?'ar':'en'; }
  function t(k) { return T[ql()][k]; }

  var cards = [];
  document.querySelectorAll('article.pkg').forEach(function (card) {
    var demo = card.querySelector('a[href*="/t/"]');
    if (!demo) return;
    var nameEl = card.querySelector('h3');
    var name = nameEl ? nameEl.textContent.trim() : '';
    var holder = card.querySelector('.cta') || card.querySelector('.body') || card;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pv-btn';
    b.textContent = t('btn');
    b.setAttribute('aria-label', t('btn') + ' — ' + name);
    b.addEventListener('click', function () { open(demo.href, name); });
    holder.appendChild(b);
    cards.push({ card: card, btn: b, name: name });
  });

  /* عدد القوالب اللي عليها ديمو حي: بيتحسب من الصفحة نفسها، مش رقم مكتوب بإيد
     (الرقم الثابت كان بيفضل غلط أول ما يتضاف قالب أو يتشال ديمو). */
  var tc = document.querySelector('.t-count');
  if (tc) tc.textContent = (ql() === 'en' ? cards.length + ' templates' : cards.length + ' \u0642\u0648\u0627\u0644\u0628');


  /* بحث في الكتالوج: الزائر بيدور على «مطعم» أو «عيادة» بدل ما يمر على ٢٣ كارت.
     الفلترة على نص الكارت نفسه (الاسم والوصف والمميزات) — مفيش تصنيفات مخترعة. */
  (function () {
    var grid = document.querySelector('.grid3');
    if (!grid) return;
    var all = [].slice.call(grid.querySelectorAll('article.pkg'));
    if (all.length < 6) return;
    var bar = document.createElement('div');
    bar.className = 'cat-search';
    bar.innerHTML = '<input type="search" class="cat-q" autocomplete="off">' +
      '<select class="cat-sort">' +
      '<option value="default"></option>' +
      '<option value="price-asc"></option>' +
      '<option value="price-desc"></option>' +
      '</select>' +
      '<span class="cat-n" aria-live="polite"></span>';
    var box = document.createElement('p');
    box.className = 'cat-empty';
    box.hidden = true;
    grid.parentNode.insertBefore(bar, grid);
    grid.parentNode.insertBefore(box, grid.nextSibling);
    var q = bar.querySelector('.cat-q');
    var n = bar.querySelector('.cat-n');
    var selEl = bar.querySelector('.cat-sort');
    function fillSort() {
      var en = (ql() === 'en');
      q.setAttribute('aria-label', en ? 'Search templates' : '\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0642\u0648\u0627\u0644\u0628');
      selEl.setAttribute('aria-label', en ? 'Sort templates' : '\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0642\u0648\u0627\u0644\u0628');
      var op = selEl.options;
      op[0].textContent = en ? 'Default order' : '\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0627\u0641\u062a\u0631\u0627\u0636\u064a';
      op[1].textContent = en ? 'Price: low to high' : '\u0627\u0644\u0633\u0639\u0631: \u0627\u0644\u0623\u0642\u0644 \u0623\u0648\u0644\u064b\u0627';
      op[2].textContent = en ? 'Price: high to low' : '\u0627\u0644\u0633\u0639\u0631: \u0627\u0644\u0623\u0639\u0644\u0649 \u0623\u0648\u0644\u064b\u0627';
      q.placeholder = en ? 'Search templates: restaurant, clinic, store\u2026' : '\u062f\u0648\u0631 \u0639\u0644\u0649 \u0642\u0627\u0644\u0628: \u0645\u0637\u0639\u0645\u060c \u0639\u064a\u0627\u062f\u0629\u060c \u0645\u062a\u062c\u0631\u2026';
      box.textContent = en ? 'No template matches that word.' : '\u0645\u0641\u064a\u0634 \u0642\u0627\u0644\u0628 \u0628\u064a\u0637\u0627\u0628\u0642 \u0627\u0644\u0643\u0644\u0645\u0629 \u062f\u064a.';
    }
    window.__qsort = fillSort;
    try { fillSort(); } catch (e) {}
    function norm(t) {
      return String(t || '').toLowerCase()
        .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
        .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064a').replace(/\u0629/g, '\u0647')
        .replace(/\s+/g, ' ');
    }
    var texts = all.map(function (c) { return norm(c.innerText); });
    function apply() {
      var v = norm(q.value).trim();
      var alt = v ? alsoEn(v) : [];
      var shown = 0;
      all.forEach(function (c, i) {
        var cur = norm(c.innerText);
        var ok = !v || texts[i].indexOf(v) >= 0 || cur.indexOf(v) >= 0;
        if (!ok && alt.length) {
          for (var j = 0; j < alt.length; j++) {
            if (alt[j] && (texts[i].indexOf(alt[j]) >= 0 || cur.indexOf(alt[j]) >= 0)) { ok = true; break; }
          }
        }
        c.hidden = !ok;
        if (ok) shown++;
      });
      n.textContent = shown + ' / ' + all.length;
      box.hidden = shown !== 0;
    }
    /* الترتيب بالسعر: مفيش في الكتالوج الأصلي، والمنافسين (ThemeForest/TemplateMonster) بيعرضوه */
    var srt = bar.querySelector('.cat-sort');
    var base = all.slice();
    function priceOf(c) {
      var e = c.querySelector('.local-price');
      var v = e ? parseFloat(e.getAttribute('data-usd')) : NaN;
      return isNaN(v) ? Infinity : v;
    }
    function reorder() {
      var mode = srt ? srt.value : 'default';
      var order = base.slice();
      if (mode === 'price-asc') order.sort(function (a, b) { return priceOf(a) - priceOf(b); });
      else if (mode === 'price-desc') order.sort(function (a, b) { return priceOf(b) - priceOf(a); });
      order.forEach(function (c) { grid.appendChild(c); });
    }
    if (srt) srt.addEventListener('change', reorder);

    /* البحث بالعربي أو الإنجليزي في أي وضع لغة: لو الكلمة عربي، بندوّر بمعناها الإنجليزي كمان */
    function alsoEn(v) {
      var d = window.__qdict; if (!d || !v) return [];
      var out = [];
      for (var k in d) {
        if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
        if (norm(k).indexOf(v) >= 0) { out.push(norm(d[k])); if (out.length >= 8) break; }
      }
      return out;
    }

    q.addEventListener('input', apply);
    apply();
  })();

  if (!cards.length) return;

  var ov = document.createElement('div');
  ov.className = 'pv-ov';
  ov.hidden = true;
  ov.innerHTML = [
    '<div class="pv-sheet" role="dialog" aria-modal="true" aria-label="preview">',
    '  <div class="pv-bar">',
    '    <b class="pv-name"></b>',
    '    <span class="pv-note"></span>',
    '    <div class="pv-dev" role="group">',
    '      <button type="button" data-dev="d" class="on"></button>',
    '      <button type="button" data-dev="m"></button>',
    '    </div>',
    '    <a class="pv-open" target="_blank" rel="noopener"></a>',
    '    <button type="button" class="pv-x" aria-label="close">×</button>',
    '  </div>',
    '  <div class="pv-stage"><iframe class="pv-if" loading="lazy" title=""></iframe></div>',
    '</div>',
  ].join('');
  document.body.appendChild(ov);

  var sheet = ov.querySelector('.pv-sheet');
  var frame = ov.querySelector('.pv-if');
  var nameEl = ov.querySelector('.pv-name');
  var noteEl = ov.querySelector('.pv-note');
  var openEl = ov.querySelector('.pv-open');
  var closeEl = ov.querySelector('.pv-x');
  var devBtns = ov.querySelectorAll('.pv-dev button');
  var dev = 'd';
  var lastFocus = null;

  function label() {
    noteEl.textContent = t('note');
    openEl.textContent = t('open');
    closeEl.setAttribute('aria-label', t('close'));
    devBtns[0].textContent = t('desktop');
    devBtns[1].textContent = t('mobile');
    cards.forEach(function (c) {
      c.btn.textContent = t('btn');
      c.btn.setAttribute('aria-label', t('btn') + ' — ' + c.name);
    });
  }

  function setDev(next) {
    dev = next;
    sheet.classList.toggle('is-mobile', dev === 'm');
    devBtns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-dev') === dev); });
  }

  function open(href, name) {
    lastFocus = document.activeElement;
    nameEl.textContent = name || t('title');
    openEl.href = href;
    frame.title = name || t('title');
    frame.src = href;
    ov.hidden = false;
    document.documentElement.classList.add('pv-lock');
    setDev('d');
    closeEl.focus();
  }

  function close() {
    ov.hidden = true;
    frame.src = 'about:blank';
    document.documentElement.classList.remove('pv-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  closeEl.addEventListener('click', close);
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  devBtns.forEach(function (b) {
    b.addEventListener('click', function () { setDev(b.getAttribute('data-dev')); });
  });
  document.addEventListener('keydown', function (e) {
    if (!ov.hidden && e.key === 'Escape') close();
  });

  /* اللغة بتتغير من زرار الصفحة، وبنحدّث نصوص المعاينة بعده. */
  var sw = document.getElementById('lang-sw');
  if (sw) sw.addEventListener('click', function () { setTimeout(label, 0); });
  label();
})();
