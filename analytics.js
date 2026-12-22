(() => {
  const counter = 115272260;
  const preference = 'sweepy.analytics';
  const live = location.origin === 'https://sweepy.nik-kov.com';
  const byId = id => document.getElementById(id);
  const notice = byId('metrics-notice');
  const settings = byId('metrics-settings');
  const status = byId('metrics-status');
  const toggle = byId('metrics-toggle');
  const warning = byId('metrics-warning');
  // On direct links, keep the notice in view without covering the requested section.
  const entry = location.hash.slice(1);
  if (['help', 'reviews', 'how', 'pro', 'contact'].includes(entry)) {
    byId(entry).prepend(notice);
  }

  let active = false;
  let queue;
  let temporaryChoice;
  let referer = '';

  // The language router never loads Metrica. Attribute its single follow-up view
  // to the external origin, without forwarding a query string or a fragment.
  try {
    let source = document.referrer;
    if (source && new URL(source).origin === location.origin && new URL(source).pathname === '/') {
      source = sessionStorage.getItem('sweepy.source') || '';
    }
    if (/^https?:\/\//.test(source)) referer = new URL(source).origin;
    sessionStorage.removeItem('sweepy.source');
  } catch {}

  function start() {
    if (!live || active) return;
    if (!window.ym) {
      queue = window.ym = function () {
        (window.ym.a = window.ym.a || []).push(arguments);
      };
      queue.l = Date.now();
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter;
      script.onload = () => { queue = null; };
      document.head.append(script);
    }
    active = true;
    window.ym(counter, 'init', {
      defer: true,
      webvisor: false,
      clickmap: false,
      trackLinks: false,
      trackHash: false,
      ecommerce: false,
      disableYtm: true
    });
    window.ym(counter, 'hit', location.origin + location.pathname, { referer });
  }

  function stop() {
    if (!active) return;
    active = false;
    if (queue && window.ym === queue) queue.a = [];
    else window.ym(counter, 'destruct');
  }

  function applyChoice() {
    let choice = temporaryChoice;
    if (!choice) {
      try { choice = localStorage.getItem(preference); } catch {}
    }
    const blocked = navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === '1' || window.doNotTrack === '1';
    const enabled = !blocked && choice !== 'off';
    if (enabled) start();
    else stop();
    notice.hidden = !live || blocked || Boolean(choice);
    status.textContent = blocked ? status.dataset.blocked : enabled ? status.dataset.on : status.dataset.off;
    toggle.hidden = blocked;
    toggle.textContent = enabled ? toggle.dataset.off : toggle.dataset.on;
    warning.hidden = !temporaryChoice;
  }

  function choose(choice) {
    try {
      localStorage.setItem(preference, choice);
      temporaryChoice = null;
    } catch {
      temporaryChoice = choice;
    }
    applyChoice();
    if (temporaryChoice && !settings.open) settings.showModal();
  }

  for (const button of document.querySelectorAll('.metrics-info')) {
    button.hidden = !live;
    button.addEventListener('click', () => settings.showModal());
  }
  settings.addEventListener('close', applyChoice);
  byId('metrics-close').onclick = () => settings.close();
  byId('metrics-ok').onclick = () => choose('on');
  byId('metrics-off').onclick = () => choose('off');
  toggle.onclick = () => choose(active ? 'off' : 'on');
  window.addEventListener('storage', event => {
    if (event.key === preference || event.key === null) applyChoice();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) applyChoice();
  });

  // App Store review links are deliberately excluded.
  for (const link of document.querySelectorAll('a[data-install]')) {
    function track() {
      if (!active) return;
      window.ym(counter, 'reachGoal', 'app_store_click', {
        language: document.documentElement.lang,
        page: 'home',
        placement: link.dataset.install
      });
    }
    link.addEventListener('click', track);
    link.addEventListener('auxclick', event => { if (event.button === 1) track(); });
  }
  applyChoice();
})();
