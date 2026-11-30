/* Maison Soleil site script. Small on purpose: every page reads and works with
   this file blocked. It adds the phone menu, the scroll reveal, the phone
   action bar and the campaign tags on the appraisal form. */
(function () {
  var doc = document, body = doc.body;

  // Phone menu
  var toggle = doc.querySelector('.nav__toggle'), menu = doc.getElementById('menu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // Scroll reveal
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Phone action bar: appears after the first screen, hides while the form is on screen
  var bar = doc.querySelector('.mbar'), form = doc.getElementById('appraisal');
  if (bar) {
    var formVisible = false;
    function update() { bar.classList.toggle('show', window.scrollY > 420 && !formVisible); }
    window.addEventListener('scroll', update, { passive: true });
    if (form && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { formVisible = entries[0].isIntersecting; update(); }, { threshold: 0.15 }).observe(form);
    }
    update();
  }

  // Hero video: the photo shows first; the clip loads after the page, sized for the screen.
  // It is skipped for visitors who ask for less motion or less data, and it can be paused.
  var vid = doc.querySelector('.hero__video');
  if (vid) {
    var lessMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var lessData = navigator.connection && navigator.connection.saveData;
    var pauseBtn = doc.querySelector('.hero__pause'), userPaused = false;
    if (!lessMotion && !lessData) {
      var startVideo = function () {
        vid.src = vid.getAttribute(window.innerWidth >= 700 ? 'data-src-720' : 'data-src-480');
        vid.addEventListener('playing', function () { vid.classList.add('on'); if (pauseBtn) pauseBtn.hidden = false; }, { once: true });
        var p = vid.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: the photo stays */ });
      };
      if (doc.readyState === 'complete') startVideo(); else window.addEventListener('load', startVideo);
      if (pauseBtn) {
        pauseBtn.addEventListener('click', function () {
          userPaused = !vid.paused;
          if (userPaused) vid.pause(); else vid.play();
          pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
          pauseBtn.setAttribute('aria-label', userPaused ? 'Play the video' : 'Pause the video');
        });
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          if (!vid.src || userPaused) return;
          if (entries[0].isIntersecting) { var q = vid.play(); if (q && q.catch) q.catch(function () {}); } else vid.pause();
        }, { threshold: 0.05 }).observe(vid);
      }
    }
  }

  // Draft builds: the form is not connected, so sending it only shows the thank-you page
  if (doc.documentElement.getAttribute('data-preview')) {
    doc.querySelectorAll('.lead-form').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); window.location.href = f.getAttribute('data-thanks'); });
    });
  }

  // Campaign tags into the form's hidden fields, kept for the visit
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  var params = new URLSearchParams(window.location.search), store = null;
  try { store = window.sessionStorage; } catch (e) { store = null; }
  keys.forEach(function (k) {
    var v = params.get(k);
    try { if (v && store) store.setItem('ms_' + k, v); if (!v && store) v = store.getItem('ms_' + k); } catch (e) { /* storage blocked */ }
    var f = doc.querySelector('input[name="' + k + '"]');
    if (f && v) f.value = v;
  });
  var page = doc.querySelector('input[name="page"]');
  if (page) page.value = window.location.pathname;
})();
