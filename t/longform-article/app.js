(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var heads = [];
  var links = [];

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    $('bar').style.width = p + '%';

    var active = null;
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].getBoundingClientRect().top <= 140) active = heads[i].id;
    }
    links.forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#' + active);
    });
  }

  function readTime() {
    var words = ($('body').textContent || '').trim().split(/\s+/).length;
    var mins = Math.max(1, Math.round(words / 180));
    $('readTime').textContent = mins + ' دقايق قراية';
  }

  function validContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    return /^\+?[\d\s()-]{7,}$/.test(v);
  }

  function init() {
    heads = Array.prototype.slice.call(document.querySelectorAll('.body h2[id]'));
    links = Array.prototype.slice.call(document.querySelectorAll('#tocList a'));
    readTime();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    $('tocList').addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      links.forEach(function (x) { x.classList.remove('on'); });
      a.classList.add('on');
    });

    $('copyBtn').addEventListener('click', function () {
      var url = location.href;
      var done = function (ok) {
        $('copied').textContent = ok ? 'تم نسخ الرابط.' : 'انسخ الرابط من شريط العنوان.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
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
