(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var CUR = { USD: { s: '$', r: 1 }, EUR: { s: '€', r: 0.92 }, GBP: { s: '£', r: 0.79 }, AED: { s: 'د.إ ', r: 3.67 }, SAR: { s: 'ر.س ', r: 3.75 } };

  var CATS = [
    { id: 'start', n: 'مقبلات' },
    { id: 'main', n: 'أطباق رئيسية' },
    { id: 'sweet', n: 'حلويات' },
    { id: 'drink', n: 'مشروبات' }
  ];

  var DISHES = [
    { id: 'd1', cat: 'start', n: 'حمص بالطحينة', p: 7, d: 'حمص مهروس مع طحينة وزيت زيتون وليمون.', t: ['veg', 'gf'] },
    { id: 'd2', cat: 'start', n: 'سلطة فتوش', p: 9, d: 'خضار مقطّعة مع خبز محمّص ودبس رمان.', t: ['veg'] },
    { id: 'd3', cat: 'start', n: 'كبة مشوية', p: 11, d: 'أربع قطع كبة على الفحم مع صلصة لبنية.', t: [] },
    { id: 'd4', cat: 'main', n: 'دجاج مشوي بالأعشاب', p: 18, d: 'نصف دجاجة متبّلة بالزعتر والليمون مع أرز.', t: ['gf'] },
    { id: 'd5', cat: 'main', n: 'سمك يومي', p: 24, d: 'حسب الوصول، مشوي أو مقلي مع خضار موسمية.', t: ['gf'] },
    { id: 'd6', cat: 'main', n: 'طاجن خضار', p: 15, d: 'خضار مطهوّة ببطء في طاجن مع كسكس.', t: ['veg', 'hot'] },
    { id: 'd7', cat: 'main', n: 'كباب لحم', p: 22, d: 'لحم مفروم متبّل على الفحم مع خبز طازج.', t: [] },
    { id: 'd8', cat: 'sweet', n: 'كنافة بالقشطة', p: 10, d: 'قطعة كنافة دافئة مع شربات خفيف.', t: ['veg'] },
    { id: 'd9', cat: 'sweet', n: 'مهلبية بالفستق', p: 8, d: 'حلوى حليب باردة مع فستق مفروم.', t: ['veg', 'gf'] },
    { id: 'd10', cat: 'drink', n: 'ليمون بالنعناع', p: 5, d: 'عصير طازج مع نعناع وثلج.', t: ['veg', 'gf'] },
    { id: 'd11', cat: 'drink', n: 'قهوة عربية', p: 4, d: 'قهوة بالهيل تُقدَّم في دلة صغيرة.', t: ['veg', 'gf'] },
    { id: 'd12', cat: 'drink', n: 'شاي أعشاب', p: 4, d: 'خليط أعشاب موسمي، حلو أو من غير سكر.', t: ['veg', 'gf'] }
  ];

  var TAGS = { veg: 'نباتي', hot: 'حار', gf: 'من غير غلوتين' };
  var state = { cat: 'start', cur: 'USD', cart: {} };

  function money(usd) {
    var c = CUR[state.cur];
    var n = (usd * c.r).toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return c.s + n;
  }

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function renderTabs() {
    $('tabs').innerHTML = CATS.map(function (c) {
      return '<button type="button" class="tab" role="tab" data-cat="' + c.id + '" aria-selected="' + (state.cat === c.id) + '">' + c.n + '</button>';
    }).join('');
  }

  function renderDishes() {
    var list = DISHES.filter(function (d) { return d.cat === state.cat; });
    $('dishes').innerHTML = list.map(function (d) {
      var q = state.cart[d.id] || 0;
      return '<article class="dish">' +
        '<div class="dishTop"><h3>' + d.n + '</h3><span class="price">' + money(d.p) + '</span></div>' +
        '<p class="desc">' + d.d + '</p>' +
        '<div class="tags">' + d.t.map(function (t) { return '<span class="tag ' + t + '">' + TAGS[t] + '</span>'; }).join('') + '</div>' +
        '<div class="addRow">' +
          (q ? '<div class="qty"><button type="button" data-step="-1" data-id="' + d.id + '" aria-label="قلّل">−</button><span>' + q + '</span><button type="button" data-step="1" data-id="' + d.id + '" aria-label="زيد">+</button></div>'
             : '<button class="btn small" type="button" data-step="1" data-id="' + d.id + '">ضيف للمختارات</button>') +
        '</div></article>';
    }).join('');
    $('empty').hidden = list.length > 0;
    $('resultLine').textContent = plural(list.length, 'طبق', 'طبقين', 'أطباق') + ' في ' + CATS.filter(function (c) { return c.id === state.cat; })[0].n;
  }

  function renderTray() {
    var ids = Object.keys(state.cart).filter(function (k) { return state.cart[k] > 0; });
    var tot = 0;
    var rows = ids.map(function (id) {
      var d = DISHES.filter(function (x) { return x.id === id; })[0];
      var line = d.p * state.cart[id];
      tot += line;
      return '<li><span>' + d.n + ' × ' + state.cart[id] + '</span><b>' + money(line) + '</b></li>';
    });
    $('trayList').innerHTML = rows.length ? rows.join('') : '<li class="trayEmpty">لسه مختارتش حاجة. اضغط «ضيف للمختارات» على أي طبق.</li>';
    $('trayTotal').textContent = money(tot);
    $('fTray').value = ids.length
      ? ids.map(function (id) {
          var d = DISHES.filter(function (x) { return x.id === id; })[0];
          return d.n + ' × ' + state.cart[id];
        }).join('، ')
      : '';
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderTabs(); renderDishes(); renderTray();

    $('tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-cat]');
      if (!b) return;
      state.cat = b.getAttribute('data-cat');
      renderTabs(); renderDishes();
    });

    $('dishes').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-step]');
      if (!b) return;
      var id = b.getAttribute('data-id');
      var step = Number(b.getAttribute('data-step'));
      var next = (state.cart[id] || 0) + step;
      if (next <= 0) delete state.cart[id]; else state.cart[id] = next;
      renderDishes(); renderTray();
    });

    $('cur').addEventListener('change', function (e) { state.cur = e.target.value; renderDishes(); renderTray(); });

    $('clearTray').addEventListener('click', function () { state.cart = {}; renderDishes(); renderTray(); });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) { name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return; }
      if (!validContact(contact.value)) { contact.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return; }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا حجزك' + ($('fTray').value ? ' ومختاراتك' : '') + '. هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
