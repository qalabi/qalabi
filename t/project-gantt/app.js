(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var WEEKS = 8;

  var TEAMS = {
    design:  { name: 'تصميم',  cls: 'design' },
    dev:     { name: 'تطوير',  cls: 'dev' },
    content: { name: 'محتوى',  cls: 'content' },
    quality: { name: 'جودة',   cls: 'content' }
  };

  var TASKS = [
    { id: 't1', name: 'بحث المستخدم',        team: 'design',  owner: 'نور',   s: 1, e: 2, pct: 100, note: 'مقابلات قصيرة مع خمسة مستخدمين، وملخص مكتوب في صفحتين.' },
    { id: 't2', name: 'الهوية البصرية',      team: 'design',  owner: 'نور',   s: 1, e: 3, pct: 80,  note: 'ألوان وخطوط وشعار، وملف واحد بيتسلّم للفريقين.' },
    { id: 't3', name: 'واجهة الصفحة الرئيسية', team: 'dev',   owner: 'سامي',  s: 3, e: 5, pct: 45,  note: 'الصفحة الرئيسية بتتبني على الهوية، ومحتاجة النصوص قبل الأسبوع الخامس.' },
    { id: 't4', name: 'لوحة التقارير',        team: 'dev',    owner: 'سامي',  s: 5, e: 7, pct: 15,  note: 'جداول ورسوم بسيطة، من غير أي ربط ببيانات حقيقية في الديمو.' },
    { id: 't5', name: 'نصوص الموقع',          team: 'content', owner: 'ليلى', s: 2, e: 4, pct: 60,  note: 'كل صفحة بنص قصير ووصف واضح، مراجعة واحدة بس.' },
    { id: 't6', name: 'دليل الاستخدام',       team: 'content', owner: 'ليلى', s: 6, e: 8, pct: 0,   note: 'صفحة واحدة بخطوات مصوّرة، بتتكتب بعد ما الواجهة تثبت.' }
  ];

  var MILESTONES = [
    { w: 3, label: 'تسليم التصميم' },
    { w: 8, label: 'إطلاق' }
  ];

  var state = { team: 'all', sel: 't1' };

  function pct(n) { return n + '%'; }

  function stateName(t) {
    if (t.pct >= 100) return 'خلصت';
    if (t.pct > 0) return 'شغّال عليها';
    return 'لسه بتبدأ';
  }

  function renderWeekHead() {
    var h = $('weekHead');
    h.innerHTML = '';
    for (var i = 1; i <= WEEKS; i++) {
      var s = document.createElement('span');
      s.style.insetInlineStart = 'calc(' + (i - 1) + ' * 100% / ' + WEEKS + ' + 100% / ' + (WEEKS * 2) + ')';
      s.textContent = String(i);
      s.setAttribute('title', 'الأسبوع ' + i);
      s.setAttribute('aria-hidden','true');
      h.appendChild(s);
    }
  }

  function renderChips() {
    var box = $('chips');
    box.innerHTML = '';
    var all = document.createElement('button');
    all.type = 'button';
    all.setAttribute('data-t', 'all');
    all.setAttribute('aria-pressed', String(state.team === 'all'));
    all.textContent = 'كل الفرق';
    box.appendChild(all);
    Object.keys(TEAMS).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-t', k);
      b.setAttribute('aria-pressed', String(state.team === k));
      b.textContent = TEAMS[k].name;
      box.appendChild(b);
    });
  }

  function visible() {
    return TASKS.filter(function (t) { return state.team === 'all' || t.team === state.team; });
  }

  function renderRows() {
    var list = visible();
    var rows = $('rows');
    rows.innerHTML = '';
    list.forEach(function (t) {
      var row = document.createElement('div');
      row.className = 'row';

      var name = document.createElement('div');
      name.className = 'name';
      var dot = document.createElement('i');
      dot.style.background = 'var(--' + TEAMS[t.team].cls + ')';
      name.appendChild(dot);
      name.appendChild(document.createTextNode(t.name));
      row.appendChild(name);

      var track = document.createElement('div');
      track.className = 'track';
      var bar = document.createElement('button');
      bar.type = 'button';
      bar.className = 'bar3 ' + TEAMS[t.team].cls;
      bar.style.setProperty('--s', t.s);
      bar.style.setProperty('--e', t.e);
      bar.setAttribute('aria-pressed', String(state.sel === t.id));
      bar.setAttribute('data-id', t.id);
      bar.setAttribute('aria-label', t.name + '، ' + TEAMS[t.team].name + '، من الأسبوع ' + t.s + ' إلى ' + t.e + '، التقدّم ' + t.pct + '%');
      var fill = document.createElement('span');
      fill.className = 'fill';
      fill.style.width = pct(t.pct);
      var txt = document.createElement('span');
      txt.className = 'txt';
      txt.textContent = t.owner + ' · ' + pct(t.pct);
      bar.appendChild(fill);
      bar.appendChild(txt);
      track.appendChild(bar);
      row.appendChild(track);
      rows.appendChild(row);
    });

    var ms = $('msTrack');
    ms.innerHTML = '';
    MILESTONES.forEach(function (m) {
      var d = document.createElement('span');
      d.className = 'ms';
      d.style.setProperty('--w', m.w);
      d.title = m.label + ' — الأسبوع ' + m.w;
      ms.appendChild(d);
    });

    $('msCap').textContent = 'تسليمات: ' + MILESTONES.map(function (m) {
      return 'الأسبوع ' + m.w + ' — ' + m.label;
    }).join(' · ');

    var hasAny = list.length > 0;
    $('empty').hidden = hasAny;
    $('board').hidden = !hasAny;
    $('resultLine').textContent = hasAny
      ? list.length + ' من ' + TASKS.length + ' مهام ظاهرة · ' + WEEKS + ' أسابيع'
      : 'مفيش مهام ظاهرة';
  }

  function renderDetail() {
    var t = TASKS.filter(function (x) { return x.id === state.sel; })[0];
    if (!t) return;
    $('dTitle').textContent = t.name;
    $('dSub').textContent = TEAMS[t.team].name + ' · ' + t.owner;
    $('dOwner').textContent = t.owner;
    $('dSpan').textContent = 'من الأسبوع ' + t.s + ' إلى ' + t.e;
    $('dDur').textContent = (t.e - t.s + 1) + ' أسابيع';
    $('dState').textContent = stateName(t);
    $('dList').hidden = false;
    $('dProgWrap').hidden = false;
    $('dPct').textContent = pct(t.pct);
    $('dBar').style.width = pct(t.pct);
    $('dNote').hidden = false;
    $('dNote').textContent = t.note;
  }

  function renderTeam() {
    var g = $('teamGrid');
    g.innerHTML = '';
    Object.keys(TEAMS).forEach(function (k) {
      var mine = TASKS.filter(function (t) { return t.team === k; });
      var weeks = mine.reduce(function (a, t) { return a + (t.e - t.s + 1); }, 0);
      var cap = Math.min(100, Math.round(weeks / (WEEKS * 2) * 100));

      var c = document.createElement('div');
      c.className = 'tcard';
      var h = document.createElement('h3');
      h.textContent = TEAMS[k].name;
      c.appendChild(h);
      var cnt = document.createElement('p');
      cnt.className = 'cnt';
      cnt.textContent = mine.length ? mine.length + ' مهام · ' + weeks + ' أسبوع عمل' : 'مفيش مهام في الفترة دي';
      c.appendChild(cnt);

      var ul = document.createElement('ul');
      mine.forEach(function (t) {
        var li = document.createElement('li');
        var n = document.createElement('span');
        n.textContent = t.name;
        var b = document.createElement('b');
        b.textContent = pct(t.pct);
        li.appendChild(n); li.appendChild(b);
        ul.appendChild(li);
      });
      if (mine.length) c.appendChild(ul);

      var cap2 = document.createElement('div');
      cap2.className = 'capBar';
      var sp = document.createElement('span');
      sp.style.width = pct(cap);
      cap2.appendChild(sp);
      c.appendChild(cap2);
      g.appendChild(c);
    });
  }

  function render() { renderRows(); renderDetail(); }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    renderWeekHead(); renderChips(); render(); renderTeam();
    $('stTasks').textContent = TASKS.length;
    $('stTeams').textContent = Object.keys(TEAMS).length - 1;
    $('stWeeks').textContent = WEEKS;

    $('chips').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]');
      if (!b) return;
      state.team = b.getAttribute('data-t');
      renderChips(); renderRows();
    });

    $('rows').addEventListener('click', function (e) {
      var b = e.target.closest('button.bar3');
      if (!b) return;
      state.sel = b.getAttribute('data-id');
      renderRows(); renderDetail();
    });

    $('resetF').addEventListener('click', function () {
      state.team = 'all';
      renderChips(); renderRows();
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
