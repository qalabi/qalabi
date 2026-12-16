(function () {
  'use strict';

  var DATA = [
    { id: 'billing', name: 'الفواتير والدفع', arts: [
      { id: 'a1', q: 'إزاي أطلع فاتورة لطلب قديم؟', a: 'افتح «طلباتي»، اختار الطلب، واضغط «تحميل الفاتورة». الفاتورة بتتنزّل PDF بنفس بيانات الطلب، ولو غيّرت بياناتك بعد الطلب الفاتورة القديمة بتفضل زي ما هي.', yes: 42, no: 3 },
      { id: 'a2', q: 'الدفع اتخصم مرتين، أعمل إيه؟', a: 'الخصم المكرر بيرجع تلقائيًا خلال ٣–٥ أيام عمل حسب البنك. لو لسه ظاهر بعد كده، ابعت رقم العمليتين من قسم التواصل وإحنا نتابعها.', yes: 28, no: 2 },
      { id: 'a3', q: 'أقدر أغيّر طريقة الدفع بعد الطلب؟', a: 'لو الطلب لسه ما اتنفذش، أيوه: افتح الطلب واختار «تعديل طريقة الدفع». بعد التنفيذ مش ممكن التغيير، وبتبقى العملية إرجاع وإعادة شراء.', yes: 19, no: 1 }
    ] },
    { id: 'sub', name: 'الاشتراك', arts: [
      { id: 'b1', q: 'إزاي أرقّي الاشتراك؟', a: 'من «الاشتراك» اختار الخطة الأعلى، والفرق بيتحسب بالتناسب عن الأيام الباقية، والترقية بتفعّل على طول من غير ما تفقد الأيام اللي فاضلة.', yes: 35, no: 4 },
      { id: 'b2', q: 'الاشتراك بيتجدد إمتى؟', a: 'بيتجدد في نفس يوم الشهر اللي اشتريت فيه، وبيوصلك تنبيه قبل التجديد بـ٣ أيام على نفس وسيلة التواصل المسجلة.', yes: 22, no: 2 },
      { id: 'b3', q: 'أقدر أنقل الاشتراك لحساب تاني؟', a: 'الاشتراك مربوط بالحساب مش بالشخص، فلو محتاج تنقله ابعت من قسم التواصل وبنراجعه معاك. التحويل بيتم مرة واحدة في فترة الاشتراك.', yes: 11, no: 3 }
    ] },
    { id: 'cancel', name: 'الإلغاء والاسترجاع', arts: [
      { id: 'c1', q: 'إزاي ألغي الاشتراك؟', a: 'من «الاشتراك» اضغط «إلغاء التجديد». الاشتراك بيفضل شغال لحد آخر يوم مدفوع، ومفيش خصم تاني بعد كده.', yes: 48, no: 5 },
      { id: 'c2', q: 'أقدر أرجّع مبلغ؟', a: 'الاسترجاع بيتم في مدة الإرجاع المعلنة وقت الشراء، وبيرجع لنفس وسيلة الدفع. الطلبات اللي اتنفذت بالكامل مش داخلة في الاسترجاع.', yes: 26, no: 6 }
    ] },
    { id: 'account', name: 'الحساب والدخول', arts: [
      { id: 'd1', q: 'نسيت كلمة السر، أعمل إيه؟', a: 'من صفحة الدخول اضغط «نسيت كلمة السر»، وهيوصلك لينك على إيميلك صالح لمدة ساعة. لو الإيميل مش واصلك، راجع مجلد الرسائل غير المرغوبة.', yes: 31, no: 1 },
      { id: 'd2', q: 'إزاي أغيّر إيميلي؟', a: 'من «بيانات الحساب» اكتب الإيميل الجديد، وهيوصلك لينك تأكيد عليه. الإيميل القديم بيفضل شغال لحد ما تأكد الجديد.', yes: 17, no: 2 }
    ] }
  ];

  var state = { q: '', open: null, voted: {} };

  var $ = function (id) { return document.getElementById(id); };

  function plural(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + one;
  }

  function norm(s) { return (s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }

  function match(art, q) {
    if (!q) return true;
    var n = norm(q);
    return norm(art.q).indexOf(n) >= 0 || norm(art.a).indexOf(n) >= 0;
  }

  function visible() {
    return DATA.map(function (g) {
      return { id: g.id, name: g.name, arts: g.arts.filter(function (a) { return match(a, state.q); }) };
    }).filter(function (g) { return g.arts.length; });
  }

  function renderToc(list) {
    $('tocList').innerHTML = list.map(function (g) {
      return '<li><a href="#g-' + g.id + '" data-g="' + g.id + '">' + g.name + ' <span class="n">' + g.arts.length + '</span></a></li>';
    }).join('');
  }

  function renderArts(list) {
    $('arts').innerHTML = list.map(function (g) {
      return '<section class="group" id="g-' + g.id + '"><h2>' + g.name + ' <span class="n">' + g.arts.length + '</span></h2>' +
        g.arts.map(function (a) {
          var v = state.voted[a.id];
          var yes = a.yes + (v === 'yes' ? 1 : 0);
          var no = a.no + (v === 'no' ? 1 : 0);
          return '<details class="art" id="' + a.id + '"' + (state.open === a.id ? ' open' : '') + ' data-id="' + a.id + '">' +
            '<summary>' + a.q + '</summary>' +
            '<div class="body"><p>' + a.a + '</p>' +
            '<div class="helpful">' +
              '<span>المقال ده فادك؟</span>' +
              '<button type="button" data-vote="yes" data-art="' + a.id + '"' + (v === 'yes' ? ' class="on"' : '') + '>👍 ' + yes + '</button>' +
              '<button type="button" data-vote="no" data-art="' + a.id + '"' + (v === 'no' ? ' class="on"' : '') + '>👎 ' + no + '</button>' +
              (v ? '<span class="thanks">شكرًا على تقييمك</span>' : '') +
            '</div></div></details>';
        }).join('') + '</section>';
    }).join('');
  }

  function render() {
    var list = visible();
    renderToc(list);
    renderArts(list);
    $('empty').hidden = list.length > 0;
    var total = list.reduce(function (a, g) { return a + g.arts.length; }, 0);
    $('resultLine').textContent = state.q
      ? (total ? plural(total, 'نتيجة', 'نتيجتين', 'نتائج') + ' للكلمة «' + state.q + '»' : 'مفيش نتائج')
      : plural(total, 'مقال', 'مقالين', 'مقالات') + ' في ' + plural(list.length, 'قسم', 'قسمين', 'أقسام');
  }

  function syncOpen() {
    document.querySelectorAll('details.art').forEach(function (d) {
      if (d.id === state.open) { d.open = true; } else { d.open = false; }
    });
    if (state.open) {
      var g = DATA.filter(function (x) { return x.arts.some(function (a) { return a.id === state.open; }); })[0];
      var art = g && g.arts.filter(function (a) { return a.id === state.open; })[0];
      if (art) {
        $('fTopic').value = art.q;
        $('pickEcho').textContent = 'المقال المفتوح: ' + art.q + '. لو لسه محتاج مساعدة ابعته في الفورم تحت.';
      }
    } else {
      $('fTopic').value = '';
      $('pickEcho').textContent = 'مفيش مقال مفتوح. افتح أي سؤال من فوق وهيتكتب هنا.';
    }
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    render();

    $('searchForm').addEventListener('submit', function (e) {
      e.preventDefault();
      state.q = $('q').value.trim();
      render();
    });

    $('q').addEventListener('input', function (e) {
      state.q = e.target.value.trim();
      render();
    });

    $('qHint').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]');
      if (!b) return;
      $('q').value = b.getAttribute('data-q');
      state.q = $('q').value;
      render();
    });

    $('clearQ').addEventListener('click', function () {
      $('q').value = '';
      state.q = '';
      render();
    });

    $('arts').addEventListener('click', function (e) {
      var vote = e.target.closest('button[data-vote]');
      if (vote) {
        e.preventDefault();
        var id = vote.getAttribute('data-art');
        state.voted[id] = vote.getAttribute('data-vote');
        render();
        syncOpen();
        return;
      }
    });

    $('arts').addEventListener('toggle', function (e) {
      var d = e.target.closest('details.art');
      if (!d) return;
      if (d.open) {
        state.open = d.id;
        syncOpen();
      } else if (state.open === d.id) {
        state.open = null;
        syncOpen();
      }
    }, true);

    $('tocList').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-g]');
      if (!a) return;
      document.querySelectorAll('.toc a').forEach(function (x) { x.classList.remove('on'); });
      a.classList.add('on');
    });

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fName'), contact = $('fContact'), msg = $('msg');
      name.classList.remove('bad'); contact.classList.remove('bad');
      if (!name.value.trim()) {
        name.classList.add('bad'); msg.className = 'msg err'; msg.textContent = 'اكتب اسمك.'; name.focus(); return;
      }
      if (!validContact(contact.value)) {
        contact.classList.add('bad'); msg.className = 'msg err';
        msg.textContent = 'اكتب إيميل أو رقم واتساب صحيح.'; contact.focus(); return;
      }
      msg.className = 'msg ok';
      msg.textContent = 'وصلنا سؤالك. هنرد عليك على نفس الوسيلة.';
      $('submitBtn').disabled = true;
      $('submitBtn').textContent = 'تم الإرسال ✓';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
