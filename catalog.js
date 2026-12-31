/* قالبي — بحث وفلاتر وترتيب على الكتالوج + صفحة تفاصيل لكل قالب + الترخيص.
   كل حاجة بتتقرا من الكارت نفسه في الصفحة، مفيش بيانات مخترعة. */
(function () {
  'use strict';
  var L = {
    ar: {
      search: 'ابحث باسم القالب أو باللي بيعمله…',
      sort: 'الترتيب',
      sDefault: 'المقترح', sLow: 'الأرخص أولًا', sHigh: 'الأغلى أولًا', sAZ: 'أبجدي',
      type: 'النوع', tAll: 'الكل', tTpl: 'بديمو مباشر', tSite: 'قوالب مواقع', tRes: 'موارد',
      min: 'من', max: 'إلى', cur: 'دولار',
      found: 'قالب ظاهر', none: 'مفيش قالب مطابق. جرّب كلمة أوسع أو امسح الفلاتر.',
      clear: 'مسح الفلاتر',
      details: 'التفاصيل', demo: 'شاهد العرض التجريبي', ask: 'اسأل عن القالب',
      inside: 'إيه اللي جواه', notInside: 'إيه اللي مش جواه', req: 'متطلبات التشغيل', lic: 'الترخيص',
      licLine: 'الترخيص: استخدام واحد لموقع واحد · لا إعادة بيع · لا استرداد بعد التسليم.',
      licFull: 'بتشتري حق استخدام واحد: موقع واحد ليك أو لعميل واحد. ممنوع إعادة البيع أو التوزيع أو نشر الملفات كما هي. لا استرداد بعد التسليم لأن الملفات بتتسلّم كاملة وتقدر تفتحها قبل ما تدفع في الديمو. لو محتاج أكتر من موقع، كل موقع بترخيصه.',
      inFiles: 'ملفات HTML وCSS وJS مفتوحة + مجلد صور + ملف مواصفات (SPEC).',
      inDemo: 'ديمو حي على لينك مباشر تجرّبه قبل ما تقرر.',
      not1: 'الاستضافة والدومين (بترفع الملفات على هوستك).',
      not2: 'تعديلات مخصّصة أو تصميم جديد — دي بطلب منفصل.',
      not3: 'محتوى أو صور خاصة بيك؛ بتحط بياناتك مكان البيانات التجريبية.',
      not4: 'لوحة تحكم أو قاعدة بيانات — القوالب ملفات ثابتة.',
      req1: 'أي استضافة ملفات ثابتة: GitHub Pages أو Netlify أو أي هوست عادي.',
      req2: 'متصفح حديث. مفيش سيرفر ولا قاعدة بيانات ولا تثبيت حاجة.',
      price: 'السعر', close: 'إغلاق'
    },
    en: {
      search: 'Search by template name or what it does…',
      sort: 'Sort', sDefault: 'Suggested', sLow: 'Cheapest', sHigh: 'Priciest', sAZ: 'A–Z',
      type: 'Type', tAll: 'All', tTpl: 'Live demo', tSite: 'Site templates', tRes: 'Business kits',
      min: 'Min', max: 'Max', cur: 'USD',
      found: 'templates shown', none: 'Nothing matches. Try a broader word or clear the filters.',
      clear: 'Clear filters',
      details: 'Details', demo: 'Open demo', ask: 'Ask about it',
      inside: "What's included", notInside: "What's not", req: 'Requirements', lic: 'Licence',
      licLine: 'Licence: one site, one use · no resale · no refund after delivery.',
      licFull: 'You buy one use: one site for you or for one client. Reselling, redistributing or republishing the files as they are is not allowed. No refund after delivery, because the files are delivered in full and you can try the demo before paying. Need more than one site? Each site needs its own licence.',
      inFiles: 'Open HTML, CSS and JS files + image folder + a spec file (SPEC).',
      inDemo: 'A live demo on a direct link you can try before deciding.',
      not1: 'Hosting and domain (you upload the files to your own host).',
      not2: 'Custom changes or a new design — that is a separate request.',
      not3: 'Your own content or photos; you replace the demo data with yours.',
      not4: 'An admin panel or a database — these are static files.',
      req1: 'Any static host: GitHub Pages, Netlify or any ordinary host.',
      req2: 'A modern browser. No server, no database, nothing to install.',
      price: 'Price', close: 'Close'
    }
  };
  function lang() { var l=(window.QB_LANG||document.documentElement.lang||'ar').toLowerCase().slice(0,2); return l==='ar' ? 'ar' : 'en'; }
  function t(k) { return L[lang()][k]; }

  var cards = [];
  function collect() {
    cards = [];
    var arts = document.querySelectorAll('section .pkg');
    for (var i = 0; i < arts.length; i++) {
      var a = arts[i];
      var sec = a.closest('section');
      var h3 = a.querySelector('h3');
      if (!h3 || !sec) continue;
      var priceEl = a.querySelector('.local-price');
      var usd = priceEl ? parseFloat(priceEl.getAttribute('data-usd') || '') : NaN;
      var chips = [].map.call(a.querySelectorAll('.chips li'), function (li) { return li.textContent.trim(); });
      var forEl = a.querySelector('.for');
      var demo = a.querySelector('.cta a');
      var img = a.querySelector('figure img, .cover img');
      cards.push({
        el: a, sec: sec.id, title: h3.textContent.trim(),
        text: (forEl ? forEl.textContent : a.querySelector('.body') ? a.querySelector('.body').textContent : '').trim(),
        usd: isNaN(usd) ? null : usd, chips: chips,
        demo: demo ? demo.getAttribute('href') : '',
        img: img ? img.getAttribute('src') : '',
        imgAlt: img ? img.getAttribute('alt') : '',
        isTpl: demo ? /\/qalabi\/t\//.test(demo.getAttribute('href') || '') : false
      });
    }
  }

  var state = { q: '', sort: 'def', min: '', max: '', type: 'all' };

  function match(c) {
    if (state.type !== 'all') {
      if (state.type === 'tpl' && c.sec !== 'ready') return false;
      if (state.type === 'site' && c.sec !== 'websites') return false;
      if (state.type === 'res' && c.sec !== 'resources') return false;
    }
    if (state.min !== '' && (c.usd == null || c.usd < parseFloat(state.min))) return false;
    if (state.max !== '' && (c.usd == null || c.usd > parseFloat(state.max))) return false;
    if (state.q) {
      var hay = (c.title + ' ' + c.text + ' ' + c.chips.join(' ')).toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function apply() {
    var shown = 0;
    cards.forEach(function (c) { c.vis = match(c); if (c.vis) shown++; });
    // رتّب جوه كل جريد
    var grids = document.querySelectorAll('#ready .grid3, #websites .grid3, #resources .grid3');
    for (var g = 0; g < grids.length; g++) {
      var grid = grids[g];
      var mine = cards.filter(function (c) { return c.el.parentNode === grid; });
      mine.forEach(function (c) { c.el.style.display = c.vis ? '' : 'none'; });
      if (state.sort !== 'def') {
        mine.slice().sort(function (a, b) {
          if (state.sort === 'low') return (a.usd == null ? 1e9 : a.usd) - (b.usd == null ? 1e9 : b.usd);
          if (state.sort === 'high') return (b.usd == null ? -1 : b.usd) - (a.usd == null ? -1 : a.usd);
          return a.title.localeCompare(b.title, lang() === 'en' ? 'en' : 'ar');
        }).forEach(function (c) { grid.appendChild(c.el); });
      } else {
        mine.forEach(function (c) { grid.appendChild(c.el); });
      }
      var sec = grid.closest('section');
      var any = mine.some(function (c) { return c.vis; });
      if (sec) sec.style.display = any ? '' : 'none';
    }
    var cnt = document.getElementById('catCount');
    if (cnt) cnt.textContent = shown + ' ' + t('found');
    var empty = document.getElementById('catEmpty');
    if (empty) empty.style.display = shown ? 'none' : '';
    syncUrl();
  }

  function syncUrl() {
    var p = [];
    if (state.q) p.push('q=' + encodeURIComponent(state.q));
    if (state.sort !== 'def') p.push('sort=' + state.sort);
    if (state.min !== '') p.push('min=' + encodeURIComponent(state.min));
    if (state.max !== '') p.push('max=' + encodeURIComponent(state.max));
    if (state.type !== 'all') p.push('type=' + state.type);
    var url = location.pathname + (p.length ? '?' + p.join('&') : '') + location.hash;
    try { history.replaceState(null, '', url); } catch (e) { }
  }

  function readUrl() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('q')) state.q = q.get('q');
      if (q.get('sort')) state.sort = q.get('sort');
      if (q.get('min') !== null) state.min = q.get('min');
      if (q.get('max') !== null) state.max = q.get('max');
      if (q.get('type')) state.type = q.get('type');
    } catch (e) { }
  }

  function details(c) {
    var d = document.getElementById('catDlg');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'catDlg';
      d.className = 'cat-dlg';
      document.body.appendChild(d);
    }
    var price = c.usd == null ? '' : '<div class="dlg-price"><b>' + c.usd + '</b> <span>' + t('cur') + '</span></div>';
    var inside = '';
    if (c.isTpl) inside = '<li>' + t('inFiles') + '</li><li>' + t('inDemo') + '</li>';
    if (c.chips.length) inside += c.chips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var nots = c.isTpl ? [t('not1'), t('not2'), t('not3'), t('not4')] : [t('not2'), t('not3')];
    var reqs = c.isTpl ? [t('req1'), t('req2')] : [t('req1')];
    d.innerHTML =
      '<div class="dlg-in">' +
      '<button type="button" class="dlg-x" aria-label="' + t('close') + '">✕</button>' +
      (c.img ? '<img class="dlg-img" src="' + esc(c.img) + '" alt="' + esc(c.imgAlt) + '" loading="lazy">' : '') +
      '<h2>' + esc(c.title) + '</h2>' +
      (c.text ? '<p class="dlg-for">' + esc(c.text) + '</p>' : '') +
      price +
      '<h3>' + t('inside') + '</h3><ul>' + inside + '</ul>' +
      '<h3>' + t('notInside') + '</h3><ul>' + nots.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h3>' + t('req') + '</h3><ul>' + reqs.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h3>' + t('lic') + '</h3><p class="dlg-lic">' + t('licFull') + '</p>' +
      '<div class="dlg-cta">' +
      (c.demo ? '<a class="btn" href="' + esc(c.demo) + '" target="_blank" rel="noopener">' + t('demo') + '</a>' : '') +
      '<button type="button" class="btn ghost dlg-ask">' + t('ask') + '</button>' +
      '</div></div>';
    d.querySelector('.dlg-x').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }, { once: true });
    var ask = d.querySelector('.dlg-ask');
    if (ask) ask.addEventListener('click', function () {
      d.close();
      var sel = document.getElementById('inqTpl');
      if (sel) {
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].textContent.trim().indexOf(c.title.split('—')[0].trim()) === 0) { sel.selectedIndex = i; break; }
        }
      }
      var f = document.getElementById('inqName') || document.getElementById('request');
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (document.getElementById('inqName')) document.getElementById('inqName').focus({ preventScroll: true });
    });
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function toolbar() {
    var host = document.querySelector('#ready .grid3');
    if (!host || document.getElementById('catTools')) return;
    var box = document.createElement('div');
    box.id = 'catTools';
    box.className = 'cat-tools';
    box.innerHTML =
      '<div class="cat-row">' +
      '<input id="catQ" type="search" class="cat-q" placeholder="' + t('search') + '" aria-label="' + t('search') + '">' +
      '<select id="catSort" aria-label="' + t('sort') + '">' +
      '<option value="def">' + t('sDefault') + '</option>' +
      '<option value="low">' + t('sLow') + '</option>' +
      '<option value="high">' + t('sHigh') + '</option>' +
      '<option value="az">' + t('sAZ') + '</option></select>' +
      '<span class="cat-price"><label>' + t('min') + ' <input id="catMin" type="number" min="0" step="5" inputmode="numeric"></label>' +
      '<label>' + t('max') + ' <input id="catMax" type="number" min="0" step="5" inputmode="numeric"></label></span>' +
      '<button type="button" id="catClear" class="cat-clear">' + t('clear') + '</button>' +
      '</div>' +
      '<div class="cat-row2">' +
      '<span class="cat-types" role="group" aria-label="' + t('type') + '">' +
      '<button type="button" data-type="all">' + t('tAll') + '</button>' +
      '<button type="button" data-type="tpl">' + t('tTpl') + '</button>' +
      '<button type="button" data-type="site">' + t('tSite') + '</button>' +
      '<button type="button" data-type="res">' + t('tRes') + '</button></span>' +
      '<span class="cat-count" id="catCount"></span></div>' +
      '<p class="cat-lic">' + t('licLine') + '</p>';
    host.parentNode.insertBefore(box, host);
    var empty = document.createElement('div');
    empty.id = 'catEmpty';
    empty.className = 'cat-empty';
    empty.textContent = t('none');
    empty.style.display = 'none';
    host.parentNode.insertBefore(empty, host.nextSibling);

    var q = document.getElementById('catQ'), s = document.getElementById('catSort'),
      mn = document.getElementById('catMin'), mx = document.getElementById('catMax');
    q.value = state.q; s.value = state.sort; mn.value = state.min; mx.value = state.max;
    q.addEventListener('input', function () { state.q = q.value.trim(); apply(); });
    s.addEventListener('change', function () { state.sort = s.value; apply(); });
    mn.addEventListener('input', function () { state.min = mn.value; apply(); });
    mx.addEventListener('input', function () { state.max = mx.value; apply(); });
    document.getElementById('catClear').addEventListener('click', function () {
      state = { q: '', sort: 'def', min: '', max: '', type: 'all' };
      q.value = ''; s.value = 'def'; mn.value = ''; mx.value = '';
      setType('all'); apply();
    });
    var btns = box.querySelectorAll('[data-type]');
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function (e) {
      state.type = e.currentTarget.getAttribute('data-type'); setType(state.type); apply();
    });
    setType(state.type);
  }

  function setType(v) {
    var btns = document.querySelectorAll('#catTools [data-type]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-type') === v;
      btns[i].className = on ? 'on' : '';
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function addButtons() {
    cards.forEach(function (c) {
      if (c.el.querySelector('.cat-det')) return;
      var cta = c.el.querySelector('.cta');
      if (!cta) {
        cta = document.createElement('div');
        cta.className = 'cta';
        (c.el.querySelector('.body') || c.el).appendChild(cta);
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost cat-det';
      b.textContent = t('details');
      b.addEventListener('click', function () { details(c); });
      cta.appendChild(b);
    });
  }

  function styles() {
    if (document.getElementById('catStyles')) return;
    var s = document.createElement('style');
    s.id = 'catStyles';
    s.textContent = [
      '.cat-tools{border:1px solid var(--line);border-radius:14px;background:var(--card,#fff);padding:12px 14px;margin:0 0 18px}',
      '.cat-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}',
      '.cat-q{flex:1 1 240px;min-width:200px;font:inherit;font-size:14px;padding:9px 12px;border:1px solid var(--line-2);border-radius:10px;background:var(--canvas,#fff);color:inherit}',
      '.cat-tools select{font:inherit;font-size:13.5px;padding:9px 10px;border:1px solid var(--line-2);border-radius:10px;background:var(--canvas,#fff);color:inherit}',
      '.cat-price{display:flex;gap:8px;font-size:12.5px;color:var(--ink-2,#555);align-items:center}',
      '.cat-price input{width:74px;font:inherit;font-size:13px;padding:8px;border:1px solid var(--line-2);border-radius:9px;background:var(--canvas,#fff);color:inherit}',
      '.cat-clear{font:inherit;font-size:13px;font-weight:700;border:1px solid var(--line-2);background:transparent;color:var(--accent,#1f4fff);border-radius:999px;padding:7px 14px;cursor:pointer}',
      '.cat-row2{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-top:10px}',
      '.cat-types{display:flex;gap:6px;flex-wrap:wrap}',
      '.cat-types button{font:inherit;font-size:12.5px;font-weight:700;border:1px solid var(--line-2);background:transparent;color:inherit;border-radius:999px;padding:6px 13px;cursor:pointer}',
      '.cat-types button.on{background:var(--accent,#1f4fff);border-color:var(--accent,#1f4fff);color:#fff}',
      '.cat-count{font-size:12.5px;color:var(--ink-3,#777)}',
      '.cat-lic{font-size:12px;color:var(--ink-3,#777);margin:10px 0 0;line-height:1.6}',
      '.cat-empty{border:1px dashed var(--line-2);border-radius:12px;padding:18px;text-align:center;color:var(--ink-2,#555);margin:0 0 18px}',
      '.cat-det{margin-inline-start:8px}',
      '.cat-dlg{border:0;border-radius:16px;padding:0;max-width:640px;width:calc(100% - 28px);max-height:88vh;overflow:auto;background:var(--card,#fff);color:inherit}',
      '.cat-dlg::backdrop{background:rgba(12,16,28,.55)}',
      '.dlg-in{padding:18px 18px 22px;position:relative}',
      '.dlg-x{position:absolute;inset-inline-end:12px;top:12px;border:1px solid var(--line-2);background:var(--card,#fff);border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:15px}',
      '.dlg-img{width:100%;height:auto;border-radius:12px;border:1px solid var(--line);margin-bottom:14px}',
      '.cat-dlg h2{font-size:22px;margin:0 0 6px}',
      '.cat-dlg h3{font-size:14px;margin:16px 0 6px}',
      '.dlg-for{color:var(--ink-2,#555);font-size:14px;line-height:1.7;margin:0 0 8px}',
      '.dlg-price{font-size:22px;font-weight:800}.dlg-price span{font-size:12px;font-weight:600;color:var(--ink-3,#777)}',
      '.cat-dlg ul{margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.8;color:var(--ink-2,#555)}',
      '.dlg-lic{font-size:13px;line-height:1.8;color:var(--ink-2,#555);margin:0}',
      '.dlg-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function boot() {
    styles();
    collect();
    if (!cards.length) return;
    readUrl();
    toolbar();
    addButtons();
    apply();
    var sw = document.getElementById('lang-sw');
    if (sw) sw.addEventListener('click', function () {
      setTimeout(function () {
        var box = document.getElementById('catTools');
        if (box) box.parentNode.removeChild(box);
        var em = document.getElementById('catEmpty');
        if (em) em.parentNode.removeChild(em);
        document.querySelectorAll('.cat-det').forEach(function (b) { b.parentNode.removeChild(b); });
        toolbar(); addButtons(); apply();
      }, 60);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
