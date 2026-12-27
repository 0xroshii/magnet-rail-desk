// Browser locale boot for a standalone package. Rules only emit stable message keys.
(() => {
  const baseSrc = document.currentScript ? document.currentScript.src : location.href;
  const requested = new URLSearchParams(location.search).get('lang');
  let currentLang = (requested ?? document.documentElement.getAttribute('lang')) === 'zh-CN' ? 'zh-CN' : 'en';
  document.documentElement.lang = currentLang;

  const cache = new Map();
  // A portable build embeds both dictionaries before boot.
  for (const [lang, table] of Object.entries(window.railLocales || {})) {
    cache.set(lang, makeTranslator(lang, table));
  }

  function makeTranslator(lang, table) {
    const packOverrides = lang === 'en' && window.ACTIVE_LANG_PACK && window.ACTIVE_LANG_PACK.i18n;
    const merged = packOverrides ? { ...table, ...packOverrides } : table;
    function t(key, vars = {}) {
      if (!Object.hasOwn(merged, key)) throw new Error(`Missing ${lang} translation: ${key}`);
      return merged[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
    }
    t.lang = lang;
    return t;
  }

  function applyDOM(t) {
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = t(element.dataset.i18n);
    }
    for (const element of document.querySelectorAll('[data-i18n-label]')) {
      element.setAttribute('aria-label', t(element.dataset.i18nLabel));
    }
  }

  function loadLocale(lang) {
    const normalized = lang === 'zh-CN' ? 'zh-CN' : 'en';
    if (cache.has(normalized)) {
      const t = cache.get(normalized);
      currentLang = normalized;
      document.documentElement.lang = normalized;
      applyDOM(t);
      return Promise.resolve(t);
    }
    return fetch(new URL(`i18n/${normalized}.json`, baseSrc))
      .then((response) => {
        if (!response.ok) throw new Error(`Cannot load locale ${normalized}: HTTP ${response.status}`);
        return response.json();
      })
      .then((table) => {
        const t = makeTranslator(normalized, table);
        cache.set(normalized, t);
        currentLang = normalized;
        document.documentElement.lang = normalized;
        applyDOM(t);
        return t;
      });
  }

  window.GAI18n = loadLocale(currentLang);
  window.GASetLocale = (nextLang) => {
    const p = loadLocale(nextLang).then((t) => {
      window.GAI18n = Promise.resolve(t);
      window.dispatchEvent(new CustomEvent('ga:locale', { detail: { lang: t.lang, t } }));
      return t;
    });
    return p;
  };
})();
