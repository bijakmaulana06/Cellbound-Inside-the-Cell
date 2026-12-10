// CELLBOUND · Lightweight Web Audio Procedural SFX Engine (zero network overhead, mobile-safe)
(() => {
  const MUTE_KEY = 'cellbound_sfx_muted';
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch {}

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch { return null; }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, { type = 'sine', gain = 0.12, delay = 0, freqEnd = null, attack = 0.008 } = {}) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const sfx = {
    isMuted() { return muted; },
    setMuted(v) {
      muted = !!v;
      try {
        if (muted) localStorage.setItem(MUTE_KEY, '1');
        else localStorage.removeItem(MUTE_KEY);
      } catch {}
      return muted;
    },
    toggleMute() { return sfx.setMuted(!muted); },

    // Subtle glass UI tap
    click() {
      tone(580, 0.055, { type: 'sine', gain: 0.075, freqEnd: 820, attack: 0.004 });
      tone(1160, 0.04, { type: 'triangle', gain: 0.035, delay: 0.01 });
    },

    // Organelle interact / open card sparkle
    interact() {
      tone(523.25, 0.14, { type: 'sine', gain: 0.10, delay: 0 });
      tone(659.25, 0.16, { type: 'triangle', gain: 0.09, delay: 0.055 });
      tone(783.99, 0.22, { type: 'sine', gain: 0.08, delay: 0.11 });
    },

    // First-time organelle discovery chime
    discover() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(n, 0.24, { type: i % 2 ? 'triangle' : 'sine', gain: 0.10, delay: i * 0.065 });
      });
    },

    // Correct answer / snap / safe in Zona 3
    correct() {
      tone(587.33, 0.14, { type: 'sine', gain: 0.11, delay: 0 });
      tone(880.0, 0.24, { type: 'triangle', gain: 0.11, delay: 0.075 });
    },

    // Wrong answer / locked zone / hit lava
    wrong() {
      tone(220, 0.16, { type: 'triangle', gain: 0.12, freqEnd: 155, delay: 0 });
      tone(165, 0.22, { type: 'sawtooth', gain: 0.06, freqEnd: 115, delay: 0.09 });
    },

    // Zona 2 grab & drop
    grab() {
      tone(420, 0.07, { type: 'sine', gain: 0.08, freqEnd: 620, attack: 0.005 });
    },
    drop() {
      tone(660, 0.08, { type: 'sine', gain: 0.08, freqEnd: 480, attack: 0.005 });
    },

    // Zona 3 countdown warning tick & lava erupt
    lavaWarn() {
      tone(740, 0.08, { type: 'triangle', gain: 0.09, freqEnd: 620, attack: 0.004 });
    },
    lavaErupt() {
      tone(140, 0.42, { type: 'sawtooth', gain: 0.09, freqEnd: 52, attack: 0.02 });
      tone(95, 0.50, { type: 'triangle', gain: 0.12, freqEnd: 42, delay: 0.04 });
    },

    // Zone complete fanfare
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        tone(n, 0.30, { type: 'triangle', gain: 0.10, delay: i * 0.08 });
      });
    }
  };

  window.CB_SFX = sfx;

  // Delegated tactile UI click SFX on interactive buttons/links
  document.addEventListener('pointerdown', (e) => {
    const t = e.target && e.target.closest
      ? e.target.closest('button, .cb-btn, .cb-nav-btn, .cmd-item, .zone-row, .char-item')
      : null;
    if (!t || t.disabled) return;
    if (t.classList.contains('is-locked')) {
      sfx.wrong();
      return;
    }
    sfx.click();
  }, { passive: true });
})();
