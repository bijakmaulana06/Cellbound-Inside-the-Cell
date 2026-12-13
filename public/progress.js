// CELLBOUND · Unified Game Progress, Zone Unlock Rules, Score Accumulation & Dev Mode
(() => {
  const KEY = 'cellbound_progress_v1';
  const DEV_KEY = 'cellbound_dev_mode';

  // Sync ?dev=1 / ?dev=0 from URL
  try {
    const qs = new URLSearchParams(location.search);
    if (qs.get('dev') === '1') localStorage.setItem(DEV_KEY, '1');
    else if (qs.get('dev') === '0') localStorage.removeItem(DEV_KEY);
  } catch {}

  function isDevMode() {
    try {
      return localStorage.getItem(DEV_KEY) === '1';
    } catch {
      return false;
    }
  }

  function setDevMode(on) {
    try {
      if (on) localStorage.setItem(DEV_KEY, '1');
      else localStorage.removeItem(DEV_KEY);
    } catch {}
    renderDevBar();
    window.dispatchEvent(new CustomEvent('cb-devmode-change', { detail: { enabled: !!on } }));
    return !!on;
  }

  function defaultState() {
    return {
      z1Done: false,
      z2Done: false,
      z3Done: false,
      qfDone: false,
      scores: { z1: 0, z2: 0, z3: 0, qf: 0 },
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const s = parsed && parsed.scores ? parsed.scores : {};
      return {
        z1Done: !!parsed.z1Done,
        z2Done: !!parsed.z2Done,
        z3Done: !!parsed.z3Done,
        qfDone: !!parsed.qfDone,
        scores: {
          z1: Math.max(0, Math.min(100, Math.round(Number(s.z1) || 0))),
          z2: Math.max(0, Math.min(100, Math.round(Number(s.z2) || 0))),
          z3: Math.max(0, Math.min(100, Math.round(Number(s.z3) || 0))),
          qf: Math.max(0, Math.min(100, Math.round(Number(s.qf) || 0))),
        },
      };
    } catch {
      return defaultState();
    }
  }

  function save(st) {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch {}
  }

  function withTotal(st) {
    const total = (st.scores.z1 || 0) + (st.scores.z2 || 0) + (st.scores.z3 || 0) + (st.scores.qf || 0);
    return { ...st, scores: { ...st.scores }, total, maxTotal: 400 };
  }

  const api = {
    get() {
      return withTotal(load());
    },

    recordZone(zoneKey, score) {
      const st = load();
      const clean = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
      if (zoneKey === 'z1') {
        st.z1Done = true;
        st.scores.z1 = Math.max(st.scores.z1, clean);
      } else if (zoneKey === 'z2') {
        st.z2Done = true;
        st.scores.z2 = Math.max(st.scores.z2, clean);
      } else if (zoneKey === 'z3') {
        st.z3Done = true;
        st.scores.z3 = Math.max(st.scores.z3, clean);
      } else if (zoneKey === 'qf') {
        st.qfDone = true;
        st.scores.qf = Math.max(st.scores.qf, clean);
      }
      save(st);
      const out = withTotal(st);
      if (typeof window.mpSyncScore === 'function') {
        try { window.mpSyncScore(out); } catch {}
      }
      return out;
    },

    isDevMode,
    setDevMode,
    toggleDevMode() {
      return setDevMode(!isDevMode());
    },

    isZoneUnlocked(zoneNum) {
      if (isDevMode()) return true;
      const st = load();
      if (zoneNum === 1) return true;
      if (zoneNum === 2) return !!st.z1Done;
      if (zoneNum === 3) return !!st.z1Done && !!st.z2Done;
      return true;
    },

    lockReason(zoneNum) {
      if (isDevMode()) return '';
      const st = load();
      if (zoneNum === 2 && !st.z1Done) {
        return 'Selesaikan Zona 1 (The Explorer) terlebih dahulu untuk membuka Zona 2.';
      }
      if (zoneNum === 3) {
        if (!st.z1Done) return 'Selesaikan Zona 1 dan Zona 2 terlebih dahulu untuk membuka Zona 3.';
        if (!st.z2Done) return 'Selesaikan Zona 2 (The Protein Factory) terlebih dahulu untuk membuka Zona 3.';
      }
      return '';
    },

    summaryHtml() {
      const p = withTotal(load());
      return `<div class="fact" style="justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center">
        <span style="font-size:13px;color:var(--ink-secondary)">Akumulasi Skor: <b>Z1 ${p.scores.z1}</b> · <b>Z2 ${p.scores.z2}</b> · <b>Z3 ${p.scores.z3}</b> · <b>Kuis ${p.scores.qf}</b></span>
        <span class="cb-badge amber cb-num">Total ${p.total}/${p.maxTotal}</span>
      </div>`;
    },

    reset() {
      const st = defaultState();
      save(st);
      return withTotal(st);
    },
  };

  window.CB_PROGRESS = api;

  // Floating Dev Mode Bar (muncul hanya saat Dev Mode aktif; toggle cepat: Ctrl+Shift+D atau ?dev=1)
  function renderDevBar() {
    if (!document.body) return;
    let bar = document.getElementById('cb-dev-bar');
    if (!isDevMode()) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'cb-dev-bar';
      bar.style.cssText = 'position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:110;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(28,16,56,0.92);border:1px solid rgba(255,115,241,0.55);box-shadow:0 10px 28px rgba(4,6,24,0.55),0 0 18px rgba(255,115,241,0.25);font:700 11.5px var(--font-display,system-ui);color:#faf8ff;max-width:94vw;flex-wrap:wrap;justify-content:center';
      bar.innerHTML = `
        <span style="color:#ff73f1;letter-spacing:.05em">DEV MODE</span>
        <span style="color:#cdc6e6;font-weight:600">Semua Zona Terbuka</span>
        <button type="button" id="cb-dev-z1" style="min-height:24px;padding:3px 9px;font-size:11px;border-radius:999px">Z1</button>
        <button type="button" id="cb-dev-z2" style="min-height:24px;padding:3px 9px;font-size:11px;border-radius:999px">Z2</button>
        <button type="button" id="cb-dev-z3" style="min-height:24px;padding:3px 9px;font-size:11px;border-radius:999px">Z3</button>
        <button type="button" id="cb-dev-qf" style="min-height:24px;padding:3px 9px;font-size:11px;border-radius:999px">Kuis</button>
        <button type="button" id="cb-dev-off" class="alt" style="min-height:24px;padding:3px 9px;font-size:11px;border-radius:999px">Matikan</button>
      `;
      document.body.appendChild(bar);
      bar.querySelector('#cb-dev-z1').onclick = () => {
        if (location.pathname === '/' || location.pathname === '/home.html') location.href = '/play?go=zona1&dev=1';
        else if (window.z2isActive && window.z2isActive() && window.exitZone2Silent) window.exitZone2Silent();
      };
      bar.querySelector('#cb-dev-z2').onclick = () => {
        if (window.startZone2) window.startZone2();
        else location.href = '/play?go=zona2&dev=1';
      };
      bar.querySelector('#cb-dev-z3').onclick = () => {
        if (window.startZone3) {
          if (window.z2isActive && window.z2isActive() && window.exitZone2Silent) window.exitZone2Silent();
          window.startZone3();
        } else location.href = '/zona3?dev=1';
      };
      bar.querySelector('#cb-dev-qf').onclick = () => {
        if (window.startFinalQuiz) {
          if (window.z2isActive && window.z2isActive() && window.exitZone2Silent) window.exitZone2Silent();
          if (window.z3isActive && window.z3isActive() && window.exitZone3Silent) window.exitZone3Silent();
          window.startFinalQuiz(false);
        } else location.href = '/play?go=zona1&dev=1';
      };
      bar.querySelector('#cb-dev-off').onclick = () => {
        setDevMode(false);
        if (typeof window.toast === 'function') window.toast('Dev Mode dimatikan. Penguncian zona kembali normal.', false, 2600);
      };
    }
  }

  addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      const on = setDevMode(!isDevMode());
      if (typeof window.toast === 'function') {
        window.toast(on ? '🛠️ Dev Mode AKTIF: Semua zona (Zona 1, 2, 3) terbuka!' : 'Dev Mode dimatikan.', false, 3000);
      } else if (window.__home && window.__home.say) {
        window.__home.say(on ? '🛠️ Dev Mode aktif! Semua zona sudah terbuka.' : 'Dev Mode dimatikan.', 3000);
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderDevBar, { once: true });
  } else {
    renderDevBar();
  }
})();
