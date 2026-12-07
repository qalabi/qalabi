/* مفتاح — مكتب عقارات | app.js
   المعروضات كلها هنا. عدّل أو زوّد وحدات من المصفوفة LISTINGS. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms للديمو — بدّله بمفتاحك

const LISTINGS = [
  { id: 'u1',  t: 'شقة',  rooms: 2, area: 95,  price: 120000, spot: 'حي الحدائق' },
  { id: 'u2',  t: 'شقة',  rooms: 3, area: 130, price: 165000, spot: 'الضاحية الشمالية' },
  { id: 'u3',  t: 'شقة',  rooms: 1, area: 62,  price: 78000,  spot: 'وسط المدينة' },
  { id: 'u4',  t: 'شقة',  rooms: 4, area: 175, price: 232000, spot: 'حي الحدائق' },
  { id: 'u5',  t: 'شقة',  rooms: 3, area: 145, price: 189000, spot: 'وسط المدينة' },
  { id: 'u6',  t: 'فيلا', rooms: 5, area: 320, price: 249000, spot: 'الضاحية الشمالية' },
  { id: 'u7',  t: 'فيلا', rooms: 4, area: 280, price: 210000, spot: 'حي الحدائق' },
  { id: 'u8',  t: 'فيلا', rooms: 6, area: 400, price: 245000, spot: 'الضاحية الشمالية' },
  { id: 'u9',  t: 'مكتب', rooms: 3, area: 110, price: 145000, spot: 'حي الأعمال' },
  { id: 'u10', t: 'مكتب', rooms: 5, area: 190, price: 198000, spot: 'حي الأعمال' },
  { id: 'u11', t: 'أرض',  rooms: 0, area: 500, price: 96000,  spot: 'المنطقة الجنوبية' },
  { id: 'u12', t: 'أرض',  rooms: 0, area: 800, price: 148000, spot: 'المنطقة الجنوبية' }
];

const TYPES = ['شقة', 'فيلا', 'مكتب', 'أرض'];

const $ = (id) => document.getElementById(id);
const state = { type: 'all', rooms: 0, budget: 250000 };

/* ---------- formatting ---------- */
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, one, two, many) => (n === 1 ? one : n === 2 ? two : (n >= 3 && n <= 10 ? many : one));

/* ---------- type chips ---------- */
function renderTypeChips() {
  const box = $('type-chips');
  box.innerHTML = ['all', ...TYPES].map((t) => {
    const label = t === 'all' ? 'كل الأنواع' : t;
    return `<button type="button" data-type="${esc(t)}" aria-pressed="${state.type === t}">${esc(label)}</button>`;
  }).join('');
  box.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      state.type = b.dataset.type;
      renderTypeChips();
      renderListings();
    });
  });
}

/* ---------- listings ---------- */
function matches(l) {
  if (state.type !== 'all' && l.t !== state.type) return false;
  if (state.rooms) {
    if (state.rooms === 4) { if (l.rooms < 4) return false; }
    else if (l.rooms !== state.rooms) return false;
  }
  if (l.price > state.budget) return false;
  return true;
}

function renderListings() {
  const list = LISTINGS.filter(matches);
  const grid = $('listing-grid');

  grid.innerHTML = list.map((l) => `
    <article class="listing">
      <div class="listing-top">
        <span class="listing-type">${esc(l.t)}</span>
        <span class="listing-price">${money(l.price)}</span>
      </div>
      <h3>${esc(l.t)} في ${esc(l.spot)}</h3>
      <ul class="listing-specs">
        <li>المساحة <b>${l.area} م²</b></li>
        <li>${l.rooms ? 'الغرف <b>' + l.rooms + '</b>' : 'أرض فضاء'}</li>
        <li>السعر للمتر <b>${money(l.price / l.area)}</b></li>
      </ul>
      <div class="listing-actions">
        <button class="btn btn-clay btn-sm" type="button" data-calc="${esc(l.id)}">احسب القسط</button>
        <button class="btn btn-ghost btn-sm" type="button" data-visit="${esc(l.id)}">اطلب معاينة</button>
      </div>
    </article>`).join('');

  grid.querySelectorAll('[data-calc]').forEach((b) => {
    b.addEventListener('click', () => {
      const l = LISTINGS.find((x) => x.id === b.dataset.calc);
      $('c-price').value = l.price;
      calcUpdate();
      document.getElementById('calc').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  grid.querySelectorAll('[data-visit]').forEach((b) => {
    b.addEventListener('click', () => {
      $('v-unit').value = b.dataset.visit;
      document.getElementById('visit').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => $('v-name').focus({ preventScroll: true }), 380);
    });
  });

  $('empty').hidden = list.length > 0;
  $('result-count').innerHTML = list.length
    ? `<b>${list.length}</b> ${plural(list.length, 'وحدة معروضة', 'وحدتان معروضتان', 'وحدات معروضة')} من ${LISTINGS.length}`
    : 'مفيش نتايج';
}

/* ---------- calculator ---------- */
function calcUpdate() {
  const price = Math.max(0, Number($('c-price').value) || 0);
  const pct = Number($('c-down-pct').value);
  const years = Number($('c-years').value);

  const down = price * pct / 100;
  const rest = price - down;
  const months = years * 12;
  const monthly = months > 0 ? rest / months : 0;

  $('c-down-pct-out').textContent = pct + '%';
  $('c-down-out').textContent = money(down);
  $('c-years-out').textContent = years + (years === 1 ? ' سنة' : years === 2 ? ' سنتين' : ' سنوات');
  $('c-monthly').textContent = money(monthly);
  $('c-rest').textContent = money(rest);
  $('c-months').textContent = months;
  $('c-total').textContent = money(price);
}

function initCalc() {
  ['c-price', 'c-down-pct', 'c-years'].forEach((id) => {
    $(id).addEventListener('input', calcUpdate);
    $(id).addEventListener('change', calcUpdate);
  });
  calcUpdate();
}

/* ---------- filters wiring ---------- */
function initFilters() {
  $('rooms').addEventListener('change', () => {
    state.rooms = Number($('rooms').value);
    renderListings();
  });

  const budget = $('budget');
  budget.addEventListener('input', () => {
    state.budget = Number(budget.value);
    $('budget-out').textContent = money(state.budget);
    renderListings();
  });

  $('reset').addEventListener('click', () => {
    state.type = 'all'; state.rooms = 0; state.budget = 250000;
    $('rooms').value = '0';
    budget.value = '250000';
    $('budget-out').textContent = money(250000);
    renderTypeChips();
    renderListings();
  });
}

/* ---------- visit form ---------- */
function initVisitSelect() {
  const sel = $('v-unit');
  sel.innerHTML = '<option value="">اختار الوحدة</option>' + LISTINGS.map((l) =>
    `<option value="${esc(l.id)}">${esc(l.t)} — ${esc(l.spot)} — ${money(l.price)}</option>`
  ).join('');
}

function initForm() {
  const form = $('visit-form');
  const status = $('v-status');
  const btn = $('v-btn');

  const setErr = (el, msg) => {
    const wrap = el.closest('.field');
    const p = wrap.querySelector('.err');
    wrap.classList.toggle('has-err', Boolean(msg));
    if (msg) { p.textContent = msg; p.hidden = false; } else { p.hidden = true; p.textContent = ''; }
  };
  const validPhone = (v) => /^\+?[0-9][0-9\s\-()]{7,19}$/.test(v.trim());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.hidden = true;
    status.classList.remove('is-error');

    let ok = true;
    if ($('v-name').value.trim().length < 2) { setErr($('v-name'), 'اكتب اسمك (حرفين على الأقل).'); ok = false; } else setErr($('v-name'), '');
    if (!validPhone($('v-phone').value)) { setErr($('v-phone'), 'اكتب رقم دولي صح، مثال: +44 7700 900123.'); ok = false; } else setErr($('v-phone'), '');
    if (!$('v-unit').value) { setErr($('v-unit'), 'اختار الوحدة اللي عايز تعاينها.'); ok = false; } else setErr($('v-unit'), '');

    if (!ok) {
      status.hidden = false;
      status.classList.add('is-error');
      status.textContent = 'في حقول محتاجة تصحيح قبل ما نبعت.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'بنبعت…';

    const unit = LISTINGS.find((l) => l.id === $('v-unit').value);
    const payload = {
      access_key: FORM_KEY,
      subject: 'طلب معاينة — مفتاح',
      name: $('v-name').value.trim(),
      phone: $('v-phone').value.trim(),
      unit: unit ? `${unit.t} — ${unit.spot} — ${money(unit.price)}` : '—',
      notes: $('v-notes').value.trim() || '—',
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
      status.textContent = 'وصلنا طلبك. بنتواصل معاك على رقمك لتحديد ميعاد المعاينة.';
      form.reset();
    } catch (err) {
      status.hidden = false;
      status.classList.add('is-error');
      status.textContent = 'الطلب مروحش. جرّب تاني، أو كلّمنا على واتساب من الفوتر.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'ابعت طلب المعاينة';
    }
  });
}

/* ---------- boot ---------- */
renderTypeChips();
renderListings();
initCalc();
initFilters();
initVisitSelect();
initForm();
