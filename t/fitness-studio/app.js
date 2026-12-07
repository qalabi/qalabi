/* عزم — استوديو لياقة | app.js
   البيانات كلها هنا: عدّل الأيام والحصص والمدربين من غير ما تلمس الـ HTML. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms للديمو — بدّله بمفتاحك

const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

const CLASSES = [
  { d: 0, t: '07:00', n: 'قوة الصباح',      ty: 'قوة',    c: 'كابتن ياسر', du: 60, lv: 'متوسط', s: 8 },
  { d: 0, t: '12:30', n: 'كارديو سريع',     ty: 'كارديو', c: 'كابتن مروة', du: 45, lv: 'خفيف',  s: 12 },
  { d: 0, t: '18:00', n: 'يوغا مسائية',     ty: 'يوغا',   c: 'كابتن سلمى', du: 60, lv: 'خفيف',  s: 10 },
  { d: 0, t: '20:00', n: 'ملاكمة',          ty: 'ملاكمة', c: 'كابتن ياسر', du: 50, lv: 'عالي',  s: 6 },

  { d: 1, t: '07:30', n: 'HIIT نص ساعة',    ty: 'HIIT',   c: 'كابتن عمر',  du: 30, lv: 'عالي',  s: 14 },
  { d: 1, t: '17:00', n: 'إطالة وإصلاح',    ty: 'إطالة',  c: 'كابتن سلمى', du: 40, lv: 'خفيف',  s: 12 },
  { d: 1, t: '19:30', n: 'قوة الأرجل',      ty: 'قوة',    c: 'كابتن عمر',  du: 55, lv: 'متوسط', s: 8 },

  { d: 2, t: '07:00', n: 'كارديو الصباح',   ty: 'كارديو', c: 'كابتن مروة', du: 45, lv: 'متوسط', s: 10 },
  { d: 2, t: '13:00', n: 'يوغا الظهر',      ty: 'يوغا',   c: 'كابتن سلمى', du: 50, lv: 'خفيف',  s: 0 },
  { d: 2, t: '18:30', n: 'ملاكمة مسائية',   ty: 'ملاكمة', c: 'كابتن ياسر', du: 50, lv: 'عالي',  s: 4 },
  { d: 2, t: '20:00', n: 'قوة الجزء العلوي', ty: 'قوة',    c: 'كابتن ياسر', du: 55, lv: 'متوسط', s: 7 },

  { d: 3, t: '07:30', n: 'HIIT الصباح',     ty: 'HIIT',   c: 'كابتن عمر',  du: 30, lv: 'عالي',  s: 14 },
  { d: 3, t: '17:30', n: 'إطالة بعد الشغل', ty: 'إطالة',  c: 'كابتن سلمى', du: 40, lv: 'خفيف',  s: 12 },
  { d: 3, t: '19:00', n: 'كارديو مسائي',    ty: 'كارديو', c: 'كابتن مروة', du: 45, lv: 'متوسط', s: 9 },

  { d: 4, t: '07:00', n: 'قوة الصباح',      ty: 'قوة',    c: 'كابتن ياسر', du: 60, lv: 'متوسط', s: 8 },
  { d: 4, t: '12:30', n: 'يوغا وسط الأسبوع',ty: 'يوغا',   c: 'كابتن سلمى', du: 60, lv: 'خفيف',  s: 10 },
  { d: 4, t: '18:00', n: 'HIIT مسائي',      ty: 'HIIT',   c: 'كابتن عمر',  du: 30, lv: 'عالي',  s: 14 },
  { d: 4, t: '20:00', n: 'ملاكمة',          ty: 'ملاكمة', c: 'كابتن ياسر', du: 50, lv: 'عالي',  s: 5 },

  { d: 5, t: '08:00', n: 'كارديو خفيف',     ty: 'كارديو', c: 'كابتن مروة', du: 45, lv: 'خفيف',  s: 12 },
  { d: 5, t: '17:00', n: 'قوة وظيفية',      ty: 'قوة',    c: 'كابتن عمر',  du: 55, lv: 'متوسط', s: 8 },
  { d: 5, t: '19:30', n: 'إطالة مسائية',    ty: 'إطالة',  c: 'كابتن سلمى', du: 40, lv: 'خفيف',  s: 12 },

  { d: 6, t: '09:00', n: 'يوغا الصباح',     ty: 'يوغا',   c: 'كابتن سلمى', du: 60, lv: 'خفيف',  s: 14 },
  { d: 6, t: '11:00', n: 'ملاكمة مفتوحة',   ty: 'ملاكمة', c: 'كابتن ياسر', du: 60, lv: 'متوسط', s: 10 },
  { d: 6, t: '17:00', n: 'كارديو خفيف',     ty: 'كارديو', c: 'كابتن مروة', du: 45, lv: 'خفيف',  s: 12 }
];

const TYPES = ['قوة', 'كارديو', 'يوغا', 'ملاكمة', 'HIIT', 'إطالة'];

const $ = (id) => document.getElementById(id);
const state = { day: 0, type: 'all', picked: new Set() };

/* ---------- helpers ---------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
const keyOf = (cl) => cl.d + '|' + cl.t;
const dayName = (i) => DAYS[i];

/* ---------- render: day tabs ---------- */
function renderDays() {
  const box = $('days');
  box.innerHTML = DAYS.map((name, i) => {
    const count = CLASSES.filter((c) => c.d === i).length;
    return `<button type="button" role="tab" data-day="${i}" aria-selected="${i === state.day}">${esc(name)} <span class="tab-n">${count}</span></button>`;
  }).join('');
  box.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      state.day = Number(b.dataset.day);
      renderDays();
      renderClasses();
      renderHeroCard();
    });
  });
}

/* ---------- render: type filters ---------- */
function renderFilters() {
  const box = $('filters');
  const items = ['all', ...TYPES];
  box.innerHTML = items.map((t) => {
    const label = t === 'all' ? 'كل الأنواع' : t;
    const on = state.type === t;
    return `<button type="button" data-type="${esc(t)}" aria-pressed="${on}">${esc(label)}</button>`;
  }).join('');
  box.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      state.type = b.dataset.type;
      renderFilters();
      renderClasses();
    });
  });
}

/* ---------- render: class list ---------- */
function renderClasses() {
  const list = CLASSES.filter((c) => c.d === state.day && (state.type === 'all' || c.ty === state.type));
  const box = $('classes');

  if (!list.length) {
    box.innerHTML = '<p class="class-empty">مفيش حصص بالنوع ده في اليوم دا. جرّب نوع تاني أو يوم تاني.</p>';
  } else {
    box.innerHTML = list.map((cl) => {
      const k = keyOf(cl);
      const picked = state.picked.has(k);
      const full = cl.s === 0;
      const label = full ? 'مكتملة' : picked ? 'شيلها' : 'احجز';
      return `<article class="class${picked ? ' is-picked' : ''}">
        <div class="class-top">
          <span class="class-time">${esc(cl.t)}</span>
          <span class="class-type">${esc(cl.ty)}</span>
        </div>
        <h3 class="class-name">${esc(cl.n)}</h3>
        <ul class="class-meta">
          <li>${esc(cl.c)}</li>
          <li>${cl.du} دقيقة</li>
          <li>مستوى <b>${esc(cl.lv)}</b></li>
        </ul>
        <div class="class-bot">
          <p class="spots">${full ? 'مفيش أماكن' : '<b>' + cl.s + '</b> أماكن متاحة'}</p>
          <button class="btn ${picked ? 'btn-ghost' : 'btn-solid'} btn-sm" type="button"
            data-key="${esc(k)}" ${full ? 'disabled' : ''}>${label}</button>
        </div>
      </article>`;
    }).join('');
  }

  box.querySelectorAll('button[data-key]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.key;
      if (state.picked.has(k)) state.picked.delete(k); else state.picked.add(k);
      renderClasses();
      renderTray();
    });
  });

  const spots = list.reduce((sum, c) => sum + c.s, 0);
  const pl = (n, one, two, many) => (n === 1 ? one : n === 2 ? two : many);
  $('sched-count').textContent = list.length
    ? `${list.length} ${pl(list.length, 'حصة', 'حصتان', 'حصص')} يوم ${dayName(state.day)} · ${spots} ${pl(spots, 'مكان متاح', 'مكانين متاحين', 'مكان متاح')} في المجموع`
    : `مفيش حصص مطابقة يوم ${dayName(state.day)}`;
}

/* ---------- render: tray ---------- */
function renderTray() {
  const n = state.picked.size;
  $('tray-n').textContent = n;
  $('tray-word').textContent = n === 1 ? 'حصة مختارة' : 'حصص مختارة';
  $('tray-go').disabled = n === 0;
  $('tray-clear').hidden = n === 0;
}

/* ---------- render: hero card (first class of the selected day) ---------- */
function renderHeroCard() {
  const first = CLASSES.filter((c) => c.d === state.day).sort((a, b) => a.t.localeCompare(b.t))[0];
  if (!first) return;
  $('hc-day').textContent = dayName(first.d);
  $('hc-time').textContent = first.t;
  $('hc-name').textContent = first.n;
  $('hc-coach').textContent = first.c;
  $('hc-dur').textContent = first.du + ' دقيقة';
  $('hc-level').textContent = first.lv;
}

/* ---------- picked classes as readable text ---------- */
function pickedText() {
  return [...state.picked]
    .map((k) => CLASSES.find((c) => keyOf(c) === k))
    .filter(Boolean)
    .sort((a, b) => a.d - b.d || a.t.localeCompare(b.t))
    .map((c) => `${dayName(c.d)} ${c.t} — ${c.n}`)
    .join(' · ');
}

/* ---------- plans toggle ---------- */
function initPlans() {
  const note = $('plans-note');
  document.querySelectorAll('.toggle button').forEach((b) => {
    b.addEventListener('click', () => {
      const cyc = b.dataset.cycle;
      document.querySelectorAll('.toggle button').forEach((x) => x.classList.toggle('is-on', x === b));
      document.querySelectorAll('.plan-price b').forEach((el) => {
        el.textContent = '$' + (cyc === 'y' ? el.dataset.y : el.dataset.m);
      });
      document.querySelectorAll('.plan-price span').forEach((el) => {
        el.textContent = cyc === 'y' ? '/ سنة' : '/ شهر';
      });
      note.textContent = cyc === 'y' ? 'الأسعار بالدولار الأمريكي، للدفع السنوي.' : 'الأسعار بالدولار الأمريكي.';
    });
  });
}

/* ---------- day select in the form ---------- */
function initDaySelect() {
  const sel = $('f-day');
  DAYS.forEach((name, i) => {
    const o = document.createElement('option');
    o.value = name;
    o.textContent = name;
    sel.appendChild(o);
  });
}

/* ---------- tray actions ---------- */
function initTray() {
  $('tray-clear').addEventListener('click', () => {
    state.picked.clear();
    renderClasses();
    renderTray();
  });

  $('tray-go').addEventListener('click', () => {
    const notes = $('f-notes');
    notes.value = pickedText();
    $('f-day').value = dayName(state.day);
    document.getElementById('book').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $('f-name').focus({ preventScroll: true }), 380);
  });

  $('hc-jump').addEventListener('click', () => {
    document.getElementById('schedule').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ---------- form ---------- */
function initForm() {
  const form = $('book-form');
  const status = $('form-status');
  const btn = $('book-btn');

  const setErr = (field, msg) => {
    const wrap = field.closest('.field');
    const p = wrap.querySelector('.err');
    wrap.classList.toggle('has-err', Boolean(msg));
    if (msg) { p.textContent = msg; p.hidden = false; } else { p.hidden = true; p.textContent = ''; }
  };

  const validPhone = (v) => /^\+?[0-9][0-9\s\-()]{7,19}$/.test(v.trim());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.hidden = true;
    status.classList.remove('is-error');

    const name = $('f-name');
    const phone = $('f-phone');
    const day = $('f-day');
    let ok = true;

    if (name.value.trim().length < 2) { setErr(name, 'اكتب اسمك (حرفين على الأقل).'); ok = false; } else setErr(name, '');
    if (!validPhone(phone.value)) { setErr(phone, 'اكتب رقم دولي صح، مثال: +44 7700 900123.'); ok = false; } else setErr(phone, '');
    if (!day.value) { setErr(day, 'اختار اليوم اللي يناسبك.'); ok = false; } else setErr(day, '');

    if (!ok) {
      status.hidden = false;
      status.classList.add('is-error');
      status.textContent = 'في حقول محتاجة تصحيح قبل ما نبعت.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'بنبعت…';

    const payload = {
      access_key: FORM_KEY,
      subject: 'طلب حجز حصص — عزم',
      name: name.value.trim(),
      phone: phone.value.trim(),
      day: day.value,
      notes: $('f-notes').value.trim() || '—',
      page: location.href
    };

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || data.success === false) throw new Error('failed');
      status.hidden = false;
      status.classList.remove('is-error');
      status.textContent = 'وصلنا طلبك. بنتواصل معاك على رقمك لتأكيد الحصص.';
      form.reset();
      state.picked.clear();
      renderClasses();
      renderTray();
    } catch (err) {
      status.hidden = false;
      status.classList.add('is-error');
      status.textContent = 'الطلب مروحش. جرّب تاني، أو كلّمنا على واتساب من الفوتر.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'ابعت طلب الحجز';
    }
  });
}

/* ---------- boot ---------- */
renderDays();
renderFilters();
renderClasses();
renderTray();
renderHeroCard();
initPlans();
initDaySelect();
initTray();
initForm();
