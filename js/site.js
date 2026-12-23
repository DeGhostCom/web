/* deghost.com — language switch, header, contact form, and the hero recording. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (id) { return doc.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ language */
  var lang = 'en';

  function setLang(next, save) {
    lang = next === 'ar' ? 'ar' : 'en';
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    doc.querySelectorAll('[data-ar]').forEach(function (el) {
      if (el._en === undefined) el._en = el.innerHTML;
      el.innerHTML = lang === 'ar' ? el.getAttribute('data-ar') : el._en;
    });
    doc.querySelectorAll('[data-ar-placeholder]').forEach(function (el) {
      if (el._enPh === undefined) el._enPh = el.placeholder;
      el.placeholder = lang === 'ar' ? el.getAttribute('data-ar-placeholder') : el._enPh;
    });
    $('langBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    $('langBtn').lang = lang === 'ar' ? 'en' : 'ar';
    if (save) { try { localStorage.setItem('dg-lang', lang); } catch (e) { /* private mode */ } }
  }

  /* ------------------------------------------------------------------ hero recording */
  /* Plays only while it is on screen and the tab is in front. With reduced motion it stays on its poster. */
  function initVideo() {
    var v = $('heroVideo');
    if (!v) return;
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    var visible = true;
    function sync() {
      if (visible && !doc.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: the poster stays */ }); }
      else v.pause();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(v);
    }
    doc.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ------------------------------------------------------------------ header, menu, form */
  function initChrome() {
    var header = $('siteHeader'), menuBtn = $('menuBtn'), nav = $('nav');
    function onScroll() { header.classList.toggle('solid', window.scrollY > 24 || nav.classList.contains('open')); }
    window.addEventListener('scroll', onScroll, { passive: true });
    function setMenu(open) {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      onScroll();
    }
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    onScroll();

    $('langBtn').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar', true); });
    $('year').textContent = new Date().getFullYear();

    $('contactForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var subject = 'School demo request from ' + f.elements['name'].value + ' (' + (f.elements['company'].value || 'school') + ')';
      var body = 'Name: ' + f.elements['name'].value + '\nEmail: ' + f.elements['email'].value + '\nSchool: ' + f.elements['company'].value + '\n\n' + f.elements['message'].value;
      window.location.href = 'mailto:info@deghost.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  function start() {
    initVideo();
    initChrome();
    var saved = null;
    try { saved = localStorage.getItem('dg-lang'); } catch (e) { /* private mode */ }
    var q = /[?&]lang=(ar|en)/.exec(location.search);
    var first = q ? q[1] : saved || ((navigator.language || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en');
    setLang(first, false);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
