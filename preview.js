/* معاينة سريعة داخل الصفحة: كل قالب بديمو حي، من غير ما تسيب الكتالوج.
   بتضيف زرار «معاينة سريعة» جانب «شوف الديمو» في كل كارت فيه ديمو، وتفتح
   الديمو نفسه في إطار فوق الصفحة، بتبديل بين موبايل وديسكتوب.
   لو حاجة فشلت، الأزرار مش بتظهر والصفحة بتفضل شغالة زي ما هي. */
(function () {
  'use strict';

  var T = {
    ar: { btn: 'معاينة سريعة', title: 'معاينة سريعة', mobile: 'موبايل', desktop: 'ديسكتوب', open: 'افتح في تبويب', close: 'إغلاق', note: 'ده الديمو الحي نفسه، مش صورة.' },
    en: { btn: 'Quick preview', title: 'Quick preview', mobile: 'Mobile', desktop: 'Desktop', open: 'Open in a tab', close: 'Close', note: 'This is the live demo itself, not a picture.' },
  };
  function t(k) { return T[window.__qlang === 'en' ? 'en' : 'ar'][k]; }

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
  if (tc) tc.textContent = (window.__qlang === 'en' ? cards.length + ' templates' : cards.length + ' \u0642\u0648\u0627\u0644\u0628');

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
