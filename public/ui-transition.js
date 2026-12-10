// CELLBOUND · Smooth Cross-Page & Cross-Zone Transition Controller
(() => {
  const KEY = 'cb_nav_transition';
  const REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let curtain = null;
  let labelEl = null;
  let busy = false;

  function ensureCurtain() {
    if (curtain && curtain.isConnected) return curtain;
    curtain = document.getElementById('cb-curtain');
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.id = 'cb-curtain';
      curtain.setAttribute('aria-hidden', 'true');
      curtain.innerHTML =
        '<div class="cb-curtain-ring"></div><div class="cb-curtain-label" id="cb-curtain-label">CELLBOUND</div>';
      document.body.appendChild(curtain);
    }
    labelEl = curtain.querySelector('#cb-curtain-label');
    return curtain;
  }

  function showCurtain(label, instant) {
    const el = ensureCurtain();
    if (labelEl && label) labelEl.textContent = label;
    if (instant) el.classList.add('is-instant');
    else el.classList.remove('is-instant');
    el.classList.add('is-visible');
    if (instant) {
      void el.offsetHeight;
      el.classList.remove('is-instant');
    }
  }

  function hideCurtain(instant) {
    const el = ensureCurtain();
    if (instant) el.classList.add('is-instant');
    el.classList.remove('is-visible');
    if (instant) {
      void el.offsetHeight;
      el.classList.remove('is-instant');
    }
  }

  // Handle incoming cross-page transition smoothly
  function onBoot() {
    let payload = null;
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        sessionStorage.removeItem(KEY);
        payload = JSON.parse(raw);
      }
    } catch {}

    const hasBootLoader = !!document.getElementById('boot-loader');
    if (payload && Date.now() - (payload.ts || 0) < 8000) {
      if (hasBootLoader) {
        // #boot-loader on index.html already covers the screen cleanly
        hideCurtain(true);
      } else {
        showCurtain(payload.label || 'CELLBOUND', true);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            hideCurtain(false);
          });
        });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onBoot, { once: true });
  } else {
    onBoot();
  }

  // Prevent stuck curtain on browser Back/Forward cache restore
  window.addEventListener('pageshow', (e) => {
    busy = false;
    if (e.persisted) hideCurtain(true);
  });

  window.cbNavigate = function cbNavigate(url, label, opts = {}) {
    if (!url || busy) return;
    busy = true;
    const text = label || 'Memuat halaman…';
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ label: text, ts: Date.now() }));
    } catch {}

    if (typeof opts.onBeforeNavigate === 'function') {
      try {
        opts.onBeforeNavigate();
      } catch {}
    }

    showCurtain(text, false);
    const delay = REDUCE ? 140 : opts.delay || 280;
    setTimeout(() => {
      window.location.href = url;
    }, delay);
  };

  window.cbTransitionSwap = function cbTransitionSwap(label, swapFn) {
    if (busy) {
      if (typeof swapFn === 'function') swapFn();
      return;
    }
    busy = true;
    showCurtain(label || 'Memuat zona…', false);
    const inMs = REDUCE ? 110 : 230;
    setTimeout(() => {
      try {
        if (typeof swapFn === 'function') swapFn();
      } finally {
        requestAnimationFrame(() => {
          hideCurtain(false);
          setTimeout(() => {
            busy = false;
          }, REDUCE ? 120 : 280);
        });
      }
    }, inMs);
  };

  // Intercept internal same-origin navigation links
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;

    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) return;

    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;

    e.preventDefault();
    const label = a.dataset.navLabel || a.getAttribute('aria-label') || a.textContent.replace(/\s+/g, ' ').trim();
    const isHomeStart = typeof window.__home !== 'undefined' && typeof window.__home.zoomIn === 'function';
    window.cbNavigate(url.href, label, {
      onBeforeNavigate: isHomeStart ? () => window.__home.zoomIn() : undefined,
    });
  });
})();
