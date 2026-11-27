/* MakhanaBazar — Germany private-label page language switcher
   Loads EN (default), DE, FR, IT dictionaries and swaps the page text.
   Selection persisted in localStorage ('mb_lang'); honored on reload.
   Dictionaries: window.MB_DE / MB_FR / MB_IT defined in assets/i18n/germany-{de,fr,it}.js
   EN is the in-DOM default; switching to EN restores original innerHTML. */
(function () {
  'use strict';

  var LANGS = ['en', 'de', 'fr', 'it'];
  var LANG_TITLES = {
    en: 'English', de: 'Deutsch', fr: 'Français', it: 'Italiano',
    // html <html lang> value + dir (all LTR)
    _lang_attr: { en: 'en', de: 'de', fr: 'fr', it: 'it' }
  };

  // --- state ---
  var current = localStorage.getItem('mb_lang') || 'en';
  if (LANGS.indexOf(current) === -1) current = 'en';
  var originals = {};   // key -> original innerHTML (captured before any swap)
  var phOriginals = {}; // ph-key -> original placeholder

  // --- helpers ---
  function $(sel) { return document.querySelectorAll(sel); }

  function capture() {
    var i, el, key;
    var els = $('[data-i18n]');
    for (i = 0; i < els.length; i++) {
      el = els[i];
      key = el.getAttribute('data-i18n');
      if (!(key in originals)) originals[key] = el.innerHTML;
    }
    var phs = $('[data-i18n-ph]');
    for (i = 0; i < phs.length; i++) {
      el = phs[i];
      key = el.getAttribute('data-i18n-ph');
      if (!(key in phOriginals)) phOriginals[key] = el.getAttribute('placeholder') || '';
    }
  }

  function getDict() {
    if (current === 'en') return null;
    return window['MB_' + current.toUpperCase()] || null;
  }

  // Decode the few HTML entities that may appear so innerHTML assignment is safe in both directions.
  function apply() {
    var dict = getDict();
    document.documentElement.lang = LANG_TITLES._lang_attr[current] || 'en';

    var i, el, key, val;
    var els = $('[data-i18n]');
    for (i = 0; i < els.length; i++) {
      el = els[i];
      key = el.getAttribute('data-i18n');
      if (dict && key in dict) {
        el.innerHTML = dict[key];
      } else {
        el.innerHTML = (key in originals) ? originals[key] : el.innerHTML;
      }
    }

    // placeholders
    var phs = $('[data-i18n-ph]');
    for (i = 0; i < phs.length; i++) {
      el = phs[i];
      key = el.getAttribute('data-i18n-ph');
      val = (dict && key in dict) ? dict[key] : (phOriginals[key] || '');
      el.setAttribute('placeholder', val);
    }

    // document <title> + meta description
    if (dict) {
      if ('doc-title' in dict) document.title = dict['doc-title'];
      if ('doc-meta-desc' in dict) {
        var md = document.querySelector('meta[name="description"]');
        if (md) md.setAttribute('content', dict['doc-meta-desc']);
      }
      if ('doc-og-desc' in dict) {
        var og = document.querySelector('meta[property="og:description"]');
        if (og) og.setAttribute('content', dict['doc-og-desc']);
      }
    } else {
      // restore EN title/meta from a captured copy
      if (window.__MB_EN_TITLE) document.title = window.__MB_EN_TITLE;
      var md2 = document.querySelector('meta[name="description"]');
      if (md2 && window.__MB_EN_DESC) md2.setAttribute('content', window.__MB_EN_DESC);
      var og2 = document.querySelector('meta[property="og:description"]');
      if (og2 && window.__MB_EN_OGDESC) og2.setAttribute('content', window.__MB_EN_OGDESC);
    }

    // keep the select in sync
    var sel = document.getElementById('langSelect');
    if (sel) sel.value = current;
  }

  function persistAndApply(lang) {
    current = lang;
    try { localStorage.setItem('mb_lang', lang); } catch (e) {}
    apply();
    // fire an analytics event so we can see which languages are used
    if (window.gtag) gtag('event', 'language_switch', { 'lang': lang });
  }

  function init() {
    capture();
    // store EN title/meta for restoration
    var title = document.title;
    var md = document.querySelector('meta[name="description"]');
    var og = document.querySelector('meta[property="og:description"]');
    window.__MB_EN_TITLE = title;
    window.__MB_EN_DESC = md ? md.getAttribute('content') : '';
    window.__MB_EN_OGDESC = og ? og.getAttribute('content') : '';

    // build switcher + wire events
    var sel = document.getElementById('langSelect');
    if (sel) {
      sel.value = current;
      sel.addEventListener('change', function () {
        persistAndApply(this.value);
      });
    }
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();