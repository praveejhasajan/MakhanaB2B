/* MakhanaBazar — makhana-exporter-in-germany page language switcher (EN + DE).
   Reads window.MB_DE from assets/i18n/makhana-exporter-de.js.
   EN is the in-DOM default; switching to EN restores original innerHTML.
   Selection persisted in localStorage ('mb_lang'); honored on reload. */
(function () {
  'use strict';

  var LANGS = ['en', 'de'];
  var LANG_ATTR = { en: 'en', de: 'de' };

  var current = (function(){ try { var v = localStorage.getItem('mb_lang'); } catch(e){ v=null; } return LANGS.indexOf(v) !== -1 ? v : 'en'; })();
  var originals = {};   // key -> original innerHTML (captured before any swap)
  var phOriginals = {}; // ph-key -> original placeholder

  function $ (sel) { return document.querySelectorAll(sel); }

  function capture () {
    var i, el, key;
    var els = $('[data-i18n]');
    for (i = 0; i < els.length; i++) {
      el = els[i]; key = el.getAttribute('data-i18n');
      if (!(key in originals)) originals[key] = el.innerHTML;
    }
    var phs = $('[data-i18n-ph]');
    for (i = 0; i < phs.length; i++) {
      el = phs[i]; key = el.getAttribute('data-i18n-ph');
      if (!(key in phOriginals)) phOriginals[key] = el.getAttribute('placeholder') || '';
    }
  }

  function getDict () { return window.MB_DE || null; }

  function apply () {
    var dict = (current === 'de') ? getDict() : null;
    document.documentElement.lang = LANG_ATTR[current] || 'en';
    var i, el, key, val;
    var els = $('[data-i18n]');
    for (i = 0; i < els.length; i++) {
      el = els[i]; key = el.getAttribute('data-i18n');
      if (dict && key in dict) el.innerHTML = dict[key];
      else el.innerHTML = (key in originals) ? originals[key] : el.innerHTML;
    }
    var phs = $('[data-i18n-ph]');
    for (i = 0; i < phs.length; i++) {
      el = phs[i]; key = el.getAttribute('data-i18n-ph');
      val = (dict && key in dict) ? dict[key] : (phOriginals[key] || '');
      el.setAttribute('placeholder', val);
    }
    if (dict) {
      if ('doc-title' in dict) document.title = dict['doc-title'];
      var md = document.querySelector('meta[name="description"]');
      if (md && 'doc-meta-desc' in dict) md.setAttribute('content', dict['doc-meta-desc']);
      var og = document.querySelector('meta[property="og:description"]');
      if (og && 'doc-og-desc' in dict) og.setAttribute('content', dict['doc-og-desc']);
    } else {
      if (window.__MB_EN_TITLE) document.title = window.__MB_EN_TITLE;
      if (window.__MB_EN_DESC) { var m2 = document.querySelector('meta[name="description"]'); if (m2) m2.setAttribute('content', window.__MB_EN_DESC); }
      if (window.__MB_EN_OGDESC) { var o2 = document.querySelector('meta[property="og:description"]'); if (o2) o2.setAttribute('content', window.__MB_EN_OGDESC); }
    }
    var sel = document.getElementById('langSelect');
    if (sel) sel.value = current;
  }

  function persistAndApply (lang) {
    current = lang;
    try { localStorage.setItem('mb_lang', lang); } catch (e) {}
    apply();
    if (window.gtag) gtag('event', 'language_switch', { 'lang': lang });
  }

  function init () {
    capture();
    window.__MB_EN_TITLE = document.title;
    var md = document.querySelector('meta[name="description"]');
    var og = document.querySelector('meta[property="og:description"]');
    window.__MB_EN_DESC = md ? md.getAttribute('content') : '';
    window.__MB_EN_OGDESC = og ? og.getAttribute('content') : '';
    var sel = document.getElementById('langSelect');
    if (sel) {
      sel.value = current;
      sel.addEventListener('change', function () { persistAndApply(this.value); });
    }
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
