/* رَوض — template behaviour */
(function () {
  'use strict';

  /* ---------- currency ---------- */
  var RATES = { USD: [1, '$'], EUR: [0.92, '€'], GBP: [0.79, '£'], AED: [3.67, 'AED '], SAR: [3.75, 'SAR '] };
  var cur = 'USD';

  function money(usd) {
    var r = RATES[cur] || RATES.USD;
    var v = usd * r[0];
    var s = Math.round(v).toLocaleString('en-US');
    return '\u2066' + r[1] + s + '\u2069';
  }

  function paintPrices() {
    var nodes = document.querySelectorAll('.local-price');
    for (var i = 0; i < nodes.length; i++) {
      var usd = parseFloat(nodes[i].getAttribute('data-usd'));
      if (!isFinite(usd)) continue;
      nodes[i].textContent = money(usd);
    }
  }

  function paintCurButtons() {
    var bs = document.querySelectorAll('.cur-b');
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-cur') === cur ? 'true' : 'false');
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.cur-b') : null;
    if (!b) return;
    cur = b.getAttribute('data-cur') || 'USD';
    paintPrices();
    paintCurButtons();
  });

  /* ---------- before / after ---------- */
  var stage = document.getElementById('baStage');
  var handle = document.getElementById('baHandle');
  var range = document.getElementById('baRange');
  var beforeLayer = document.getElementById('baBefore');

  function setP(p) {
    p = Math.max(0, Math.min(100, p));
    if (beforeLayer) beforeLayer.style.setProperty('--p', p);
    if (handle) handle.style.setProperty('--p', p);
    if (range && Number(range.value) !== Math.round(p)) range.value = String(Math.round(p));
  }

  function pFromEvent(e) {
    if (!stage) return 52;
    var r = stage.getBoundingClientRect();
    var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    return (x / r.width) * 100;
  }

  if (stage) {
    var dragging = false;
    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
      setP(pFromEvent(e));
      e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      setP(pFromEvent(e));
    });
    window.addEventListener('pointerup', function () { dragging = false; });
    window.addEventListener('pointercancel', function () { dragging = false; });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  if (range) {
    range.addEventListener('input', function () { setP(Number(range.value)); });
  }
  setP(52);

  /* ---------- inquiry form ---------- */
  var form = document.getElementById('inq');
  var state = document.getElementById('formState');
  var sendBtn = document.getElementById('sendBtn');

  function fieldOf(id) { return document.getElementById(id); }
  function wrapOf(el) { return el ? el.closest('.field') : null; }
  function errOf(el) { return el ? document.querySelector('.err[data-for="' + el.id + '"]') : null; }

  function setErr(el, msg) {
    var w = wrapOf(el), p = errOf(el);
    if (w) w.classList.toggle('bad', !!msg);
    if (p) p.textContent = msg || '';
  }

  function checkContact(v) {
    if (v.length < 5) return 'اكتب بريدًا أو رقمًا صحيحًا';
    if (v.indexOf('@') > -1) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'البريد مش مكتمل';
    var digits = v.replace(/[^\d]/g, '');
    return digits.length >= 7 ? '' : 'الرقم قصير';
  }

  function validate() {
    var name = fieldOf('f-name'), contact = fieldOf('f-contact'),
        size = fieldOf('f-size'), svc = fieldOf('f-svc');
    var firstBad = null;
    if (!name.value.trim() || name.value.trim().length < 2) { setErr(name, 'اكتب الاسم'); firstBad = firstBad || name; }
    else setErr(name, '');
    var cm = checkContact(contact.value.trim());
    if (cm) { setErr(contact, cm); firstBad = firstBad || contact; } else setErr(contact, '');
    if (!size.value) { setErr(size, 'اختر المساحة'); firstBad = firstBad || size; } else setErr(size, '');
    if (!svc.value) { setErr(svc, 'اختر الخدمة'); firstBad = firstBad || svc; } else setErr(svc, '');
    return firstBad;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate();
      if (bad) {
        if (state) { state.className = 'formstate'; state.textContent = ''; }
        bad.focus();
        return;
      }
      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'جارٍ التسجيل…'; }
      if (state) { state.className = 'formstate loading'; state.textContent = 'لحظة…'; }
      window.setTimeout(function () {
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'أرسل الطلب'; }
        if (state) {
          state.className = 'formstate ok';
          state.textContent = 'تم تسجيل الطلب في العرض التجريبي — مفيش إرسال فعلي. في النسخة الحقيقية يوصل الطلب لفريق رَوض على وسيلة التواصل المكتوبة.';
        }
        form.reset();
      }, 750);
    });
    var watched = ['f-name', 'f-contact', 'f-size', 'f-svc'];
    for (var i = 0; i < watched.length; i++) {
      (function (id) {
        var el = fieldOf(id);
        if (!el) return;
        el.addEventListener('input', function () { if (wrapOf(el) && wrapOf(el).classList.contains('bad')) setErr(el, ''); });
        el.addEventListener('change', function () { if (wrapOf(el) && wrapOf(el).classList.contains('bad')) setErr(el, ''); });
      })(watched[i]);
    }
  }

  paintPrices();
  paintCurButtons();
})();
