/* مستوى — تشطيبات وديكور. حاسبة التقدير وطلب الزيارة. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms للديمو — بدّله بمفتاحك

const RATES = {
  USD: { sym: 'USD ', rate: 1,    dec: 0 },
  EUR: { sym: 'EUR ', rate: 0.92, dec: 0 },
  GBP: { sym: 'GBP ', rate: 0.79, dec: 0 },
  AED: { sym: 'AED ', rate: 3.67, dec: 0 },
  SAR: { sym: 'SAR ', rate: 3.75, dec: 0 },
};

const FINISH = {
  basic:    { label: 'أساسي',  usd: 95 },
  standard: { label: 'متوسط',  usd: 150 },
  premium:  { label: 'فاخر',   usd: 230 },
};

const UNITS = {
  apartment: { label: 'شقة',  mult: 1 },
  villa:     { label: 'فيلا', mult: 1.08 },
  office:    { label: 'مكتب', mult: 1.05 },
  shop:      { label: 'محل',  mult: 1.03 },
};

const ADDONS = {
  kitchen:   { label: 'مطبخ كامل',   usd: 2800 },
  lighting:  { label: 'تصميم إضاءة', usd: 950 },
  ac:        { label: 'تكييف مركزي', usd: 2200 },
  furniture: { label: 'حزمة أثاث',   usd: 4500 },
  bath:      { label: 'حمام إضافي',  usd: 1200 },
};

const state = { step: 1, unit: 'apartment', area: 120, finish: 'standard', addons: new Set(), baths: 0, cur: 'USD' };

const $ = (id) => document.getElementById(id);
/* round = أقل وحدة تقريب (100 للأسعار الكبيرة، 1 لسعر المتر والإضافات) */
const money = (usd, round = 100) => {
  const c = RATES[state.cur];
  const v = Math.round(usd * c.rate / round) * round;
  return c.sym + v.toLocaleString('en-US');
};

function calc() {
  const rate = FINISH[state.finish].usd;
  const mult = UNITS[state.unit].mult;
  const base = state.area * rate * mult;
  let addons = 0;
  state.addons.forEach((k) => { addons += ADDONS[k].usd; });
  addons += state.baths * ADDONS.bath.usd;
  const total = base + addons;
  return {
    rate, mult, base, addons, total,
    low: total * 0.92,
    high: total * 1.08,
  };
}

function renderEstimate() {
  const r = calc();
  $('est-low').textContent = money(r.low);
  $('est-high').textContent = money(r.high);

  const rows = [];
  rows.push([`مساحة ${state.area} م² × ${money(r.rate, 1)}/م²`, money(r.base / r.mult)]);
  if (r.mult !== 1) {
    rows.push([`نوع الوحدة: ${UNITS[state.unit].label} (+${Math.round((r.mult - 1) * 100)}%)`, money(r.base - r.base / r.mult)]);
  }
  state.addons.forEach((k) => rows.push([ADDONS[k].label, money(ADDONS[k].usd, 1)]));
  if (state.baths) rows.push([`${ADDONS.bath.label} × ${state.baths}`, money(state.baths * ADDONS.bath.usd, 1)]);
  rows.push(['الإجمالي التقديري', money(r.total)]);

  $('est-break').innerHTML = rows
    .map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`)
    .join('');
}

function renderPrices() {
  document.querySelectorAll('[data-rate]').forEach((el) => {
    el.textContent = money(FINISH[el.dataset.rate].usd, 1) + ' / م²';
  });
  document.querySelectorAll('[data-price]').forEach((el) => {
    const k = el.dataset.price;
    el.textContent = k === 'bath' ? money(ADDONS.bath.usd, 1) + ' لكل واحد' : money(ADDONS[k].usd, 1);
  });
}

function setStep(n) {
  state.step = Math.min(4, Math.max(1, n));
  document.querySelectorAll('.w-panel').forEach((p) => {
    p.hidden = Number(p.dataset.step) !== state.step;
  });
  document.querySelectorAll('.w-dot').forEach((d) => {
    const i = Number(d.dataset.goto);
    d.classList.toggle('is-on', i === state.step);
    d.classList.toggle('is-done', i < state.step);
  });
  $('w-step').textContent = String(state.step);
  $('w-progress').style.width = (state.step * 25) + '%';
  $('w-prev').disabled = state.step === 1;
  $('w-next').textContent = state.step === 4 ? 'شوف التقدير' : 'التالي';
}

function summaryText() {
  const r = calc();
  const extras = [...state.addons].map((k) => ADDONS[k].label);
  if (state.baths) extras.push(`${ADDONS.bath.label} × ${state.baths}`);
  return [
    'تقدير من الحاسبة:',
    `${UNITS[state.unit].label} — ${state.area} م² — تشطيب ${FINISH[state.finish].label}`,
    `الإضافات: ${extras.length ? extras.join('، ') : 'بدون'}`,
    `التقدير: ${money(r.low)} – ${money(r.high)}`,
  ].join('\n');
}

/* ——— الفورم ——— */
function validPhone(v) {
  const s = v.replace(/[\s()\-.]/g, '');
  return /^\+?\d{8,15}$/.test(s);
}

function setErr(id, msg) {
  const el = $(id);
  if (!msg) { el.hidden = true; el.textContent = ''; return; }
  el.textContent = msg;
  el.hidden = false;
}

function validate() {
  const ok = { name: true, phone: true, city: true };
  const name = $('v-name').value.trim();
  const phone = $('v-phone').value.trim();
  const city = $('v-city').value.trim();

  if (name.length < 2) { setErr('v-err-name', 'اكتب اسمك.'); ok.name = false; } else setErr('v-err-name', '');
  if (!validPhone(phone)) { setErr('v-err-phone', 'اكتب رقم دولي صحيح، مثال +44 7700 900123.'); ok.phone = false; } else setErr('v-err-phone', '');
  if (city.length < 2) { setErr('v-err-city', 'اكتب المدينة.'); ok.city = false; } else setErr('v-err-city', '');

  return ok.name && ok.phone && ok.city;
}

async function submitVisit(e) {
  e.preventDefault();
  const status = $('v-status');
  const btn = $('v-submit');
  if (!validate()) {
    status.hidden = true;
    return;
  }
  btn.disabled = true;
  btn.textContent = 'بنبعت…';

  const r = calc();
  const payload = {
    access_key: FORM_KEY,
    subject: `طلب زيارة — ${$('v-city').value.trim()}`,
    from_name: 'مستوى — طلب زيارة',
    name: $('v-name').value.trim(),
    phone: $('v-phone').value.trim(),
    city: $('v-city').value.trim(),
    unit: UNITS[state.unit].label,
    area: `${state.area} م²`,
    finish: FINISH[state.finish].label,
    estimate: `${money(r.low)} – ${money(r.high)}`,
    notes: $('v-notes').value.trim(),
  };

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || data.success === false) throw new Error('failed');
    status.hidden = false;
    status.classList.remove('is-error');
    status.textContent = 'وصلنا طلبك. بنتواصل معاك لتحديد موعد الزيارة، ومعاك تفاصيل التقدير اللي حسبته.';
    $('visit-form').reset();
  } catch (err) {
    status.hidden = false;
    status.classList.add('is-error');
    status.textContent = 'الطلب مروحش. جرّب تاني، أو كلّمنا على واتساب من الفوتر.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'ابعت طلب الزيارة';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  /* وحدات */
  document.querySelectorAll('input[name="unit"]').forEach((el) => {
    el.addEventListener('change', () => { state.unit = el.value; renderEstimate(); });
  });

  /* مساحة */
  const area = $('area');
  const areaNum = $('area-num');
  const clampArea = (v) => Math.min(600, Math.max(40, Number(v) || 40));
  area.addEventListener('input', () => { state.area = clampArea(area.value); areaNum.value = state.area; renderEstimate(); });
  areaNum.addEventListener('input', () => {
    state.area = clampArea(areaNum.value);
    area.value = state.area;
    renderEstimate();
  });
  areaNum.addEventListener('blur', () => { areaNum.value = state.area; });

  /* مستوى */
  document.querySelectorAll('input[name="finish"]').forEach((el) => {
    el.addEventListener('change', () => { state.finish = el.value; renderEstimate(); });
  });

  /* إضافات */
  document.querySelectorAll('[data-addon]').forEach((el) => {
    el.addEventListener('change', () => {
      if (el.checked) state.addons.add(el.dataset.addon);
      else state.addons.delete(el.dataset.addon);
      renderEstimate();
    });
  });
  $('baths').addEventListener('change', (e) => { state.baths = Number(e.target.value); renderEstimate(); });

  /* عملة */
  $('cur').addEventListener('change', (e) => {
    state.cur = e.target.value;
    renderPrices();
    renderEstimate();
  });

  /* خطوات */
  $('w-next').addEventListener('click', () => {
    if (state.step < 4) setStep(state.step + 1);
    else document.querySelector('.est').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('w-prev').addEventListener('click', () => setStep(state.step - 1));
  document.querySelectorAll('.w-dot').forEach((d) => {
    d.addEventListener('click', () => setStep(Number(d.dataset.goto)));
  });

  /* التقدير يتحوّل لطلب زيارة */
  $('est-cta').addEventListener('click', () => {
    const notes = $('v-notes');
    if (!notes.value.trim()) notes.value = summaryText();
  });

  $('visit-form').addEventListener('submit', submitVisit);
  ['v-name', 'v-phone', 'v-city'].forEach((id) => {
    $(id).addEventListener('input', () => setErr('v-err-' + id.slice(2), ''));
  });

  renderPrices();
  setStep(1);
  renderEstimate();
});
