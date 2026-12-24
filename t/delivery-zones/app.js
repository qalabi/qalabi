(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var ZONES = [
    { code: 'N1', name: 'الشمالية',        fee: 6,  days: '1 إلى 2 يوم', cutoff: '16:00', min: 20, note: 'توصيل يومي، ومفيش توصيل يوم الجمعة.' },
    { code: 'N2', name: 'شمال الوسط',      fee: 8,  days: '1 إلى 2 يوم', cutoff: '15:00', min: 25, note: 'الطلبات بعد آخر وقت بتتحسب لليوم اللي بعده.' },
    { code: 'C1', name: 'الوسط',           fee: 4,  days: 'نفس اليوم',   cutoff: '18:00', min: 15, note: 'أسرع منطقة: توصيل في نفس اليوم لو الطلب قبل آخر وقت.' },
    { code: 'C2', name: 'وسط الجنوب',      fee: 7,  days: '1 يوم',       cutoff: '17:00', min: 20, note: 'توصيل مرة واحدة يوميًا بعد الظهر.' },
    { code: 'E1', name: 'الشرقية',         fee: 12, days: '2 إلى 3 أيام', cutoff: '12:00', min: 40, note: 'منطقة بعيدة، والحد الأدنى للطلب أعلى.' },
    { code: 'S3', name: 'الجنوبية',        fee: 14, days: '2 إلى 3 أيام', cutoff: '12:00', min: 50, note: 'آخر وقت بدري، والتوصيل مش يومي.' }
  ];

  var timer = null;

  function norm(v) {
    return (v || '').toString().trim().toUpperCase().replace(/[\s\-_]/g, '');
  }

  function money(n) { return '$' + n; }

  function renderTable() {
    var tb = $('zbody');
    tb.innerHTML = '';
    ZONES.forEach(function (z) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td data-l="المنطقة"><b>' + z.name + '</b></td>' +
        '<td data-l="الأكواد"><span class="cds">' + z.code + '</span></td>' +
        '<td data-l="الرسوم" class="num"><bdi dir="ltr">' + money(z.fee) + '</bdi></td>' +
        '<td data-l="المدة">' + z.days + '</td>' +
        '<td data-l="آخر طلب"><bdi dir="ltr">' + z.cutoff + '</bdi></td>';
      tb.appendChild(tr);
    });
    var fees = ZONES.map(function (z) { return z.fee; });
    $('stZones').textContent = ZONES.length;
    $('stMin').textContent = money(Math.min.apply(null, fees));
    $('stMax').textContent = money(Math.max.apply(null, fees));
  }

  function show(which) {
    ['stEmpty', 'stLoad', 'stErr', 'zoneCard'].forEach(function (id) { $(id).hidden = id !== which; });
  }

  function suggestions(input) {
    var v = norm(input);
    var out = ZONES.filter(function (z) {
      if (!v) return true;
      return z.code.charAt(0) === v.charAt(0) || z.name.indexOf(v) > -1;
    });
    return (out.length ? out : ZONES).slice(0, 4);
  }

  function fillZone(z) {
    $('zName').textContent = z.name;
    $('zCode').textContent = 'كود المنطقة: ' + z.code;
    $('zFee').textContent = money(z.fee);
    $('zDays').textContent = z.days;
    $('zCut').textContent = z.cutoff;
    $('zMin').textContent = money(z.min);
    $('zNote').textContent = z.note;
    var b = $('zBadge');
    var same = z.days.indexOf('نفس') > -1;
    b.textContent = same ? 'توصيل نفس اليوم' : 'توصيل عادي';
    b.className = 'badge' + (same ? '' : ' late');
  }

  function check() {
    var raw = $('code').value;
    var v = norm(raw);
    var inp = $('code');
    inp.classList.remove('bad');
    if (!v) {
      inp.classList.add('bad');
      show('stEmpty');
      return;
    }
    show('stLoad');
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      var z = ZONES.filter(function (x) { return x.code === v; })[0];
      if (!z) {
        inp.classList.add('bad');
        $('errTitle').textContent = 'مفيش منطقة بالكود ' + v + '.';
        $('errSub').textContent = 'جرّب واحد من الأكواد دي:';
        var s = $('sugg');
        s.innerHTML = '';
        suggestions(v).forEach(function (x) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = x.code;
          b.addEventListener('click', function () {
            inp.value = x.code;
            inp.classList.remove('bad');
            check();
          });
          s.appendChild(b);
        });
        show('stErr');
      } else {
        fillZone(z);
        show('zoneCard');
      }
    }, 420);
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderTable();
    show('stEmpty');

    $('go').addEventListener('click', check);
    $('code').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); check(); }
    });
    $('clearBtn').addEventListener('click', function () {
      $('code').value = '';
      $('code').classList.remove('bad');
      show('stEmpty');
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
