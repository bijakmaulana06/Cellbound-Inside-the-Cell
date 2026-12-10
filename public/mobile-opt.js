// CELLBOUND · Mobile Performance Profile & Mandatory Landscape Orientation Guard
(() => {
  const qs = new URLSearchParams(location.search);
  const forceMobile = qs.get('mobile') === '1';
  const forceDesktop = qs.get('mobile') === '0';
  const forceLQ = qs.get('lq') === '1';
  const forceHQ = qs.get('hq') === '1';

  const ua = navigator.userAgent || '';
  const isTouchDevice =
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    navigator.maxTouchPoints > 0 ||
    'ontouchstart' in window;
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const minScreen = Math.min(screen.width || innerWidth, screen.height || innerHeight);
  const isMobile = forceDesktop
    ? false
    : forceMobile || isMobileUA || (isTouchDevice && minScreen <= 920);

  const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  const isLowEnd = forceHQ ? false : (forceLQ || isMobile || lowMem || lowCores);

  const useMobileOpt = isMobile && !forceHQ;
  const perf = {
    isMobile,
    isTouch: isTouchDevice || forceMobile,
    isLowEnd,
    forceLQ,
    forceHQ,
    // Crisp high-res mobile profile:
    // - Sharp fixed DPR (up to 1.5) + Antialias ON (no blurry 0.75 DPR, no dynamic resize stutter!)
    // - Fast Blinn-Phong glossy materials on mobile (3-4x faster GPU than PBR + bumpMap + onBeforeCompile)
    // - Zero multi-pass Bloom & minimal alpha overdraw so phone stays crisp AND smooth 60 FPS
    maxDpr: useMobileOpt ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2),
    minDpr: useMobileOpt ? Math.min(window.devicePixelRatio || 1, 1.5) : 1.0,
    homeMaxDpr: useMobileOpt ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2),
    antialias: !useMobileOpt && !forceLQ,
    useBloom: !useMobileOpt && !forceLQ,
    bloomScale: useMobileOpt ? 0.5 : 1,
    usePhysicalMat: !useMobileOpt && !forceLQ,
    useFastMobileMat: useMobileOpt && !forceLQ,
    useMobileGlowShader: false,
    useNoiseTex: !useMobileOpt && !forceLQ,
    noiseSize: useMobileOpt ? 64 : 256,
    noiseOctaves: useMobileOpt ? 2 : 5,
    useRimLights: !useMobileOpt && !forceLQ,
    membraneCount: useMobileOpt ? 96 : 160,
    animateMembrane: !useMobileOpt && !forceLQ,
    membraneFrameSkip: 1,
    particleCount: useMobileOpt ? 90 : 450,
    bokehCount: useMobileOpt ? 6 : 36,
    shaftCount: useMobileOpt ? 0 : 6,
    trailCount: useMobileOpt ? 28 : 70,
    emberCount: useMobileOpt ? 70 : 220,
    homeParticles: useMobileOpt ? 60 : 170,
    segScale: useMobileOpt ? 0.7 : 1,
    rerRibsPerLayer: useMobileOpt ? 8 : 14,
    nuclearPores: useMobileOpt ? 20 : 34,
    moteCount: useMobileOpt ? 8 : 18,
    enableRipples: !forceLQ,
    mmdPhysicsIters: useMobileOpt ? 1 : 3,
    physicsFrameSkip: useMobileOpt ? 2 : 1,
    useLightDefaultChar: useMobileOpt,
    z2BilayerStep: useMobileOpt ? 1.25 : 0.8,
  };

  // No-op: avoid dynamic WebGL framebuffer reallocation stutter & blurry DPR drops on mobile
  window.CB_DPR_TICK = () => {};

  window.CB_MOBILE = isMobile;
  window.CB_PERF = perf;

  const root = document.documentElement;
  if (isMobile) root.classList.add('cb-mobile');
  if (perf.isTouch) root.classList.add('cb-touch');

  // Helper to check if current viewport is portrait on a mobile device
  function isPortraitNow() {
    if (!isMobile) return false;
    return window.innerHeight > window.innerWidth;
  }

  let wasBlocked = false;
  function syncOrientationState() {
    const blocked = isPortraitNow();
    root.classList.toggle('cb-portrait-blocked', blocked);
    root.classList.toggle('cb-landscape', isMobile && !blocked);
    if (wasBlocked && !blocked) {
      // Trigger clean WebGL/UI resize after rotating to landscape
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
      setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
    }
    wasBlocked = blocked;
  }

  window.CB_IS_PAUSED = () =>
    document.hidden || root.classList.contains('cb-portrait-blocked');

  // Attempt fullscreen + landscape orientation lock (works on Android Chrome/Edge/Firefox; safe no-op on iOS Safari)
  async function tryLockLandscape(statusEl) {
    let locked = false;
    try {
      const el = document.documentElement;
      const reqFs = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (reqFs && !document.fullscreenElement && !document.webkitFullscreenElement) {
        await reqFs.call(el);
      }
    } catch {}
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        await screen.orientation.lock('landscape');
        locked = true;
      }
    } catch {}
    syncOrientationState();
    if (!locked && isPortraitNow() && statusEl) {
      statusEl.textContent = 'Browser ini tidak mendukung kunci otomatis — putar HP kamu secara horizontal (landscape) dan pastikan kunci rotasi HP tidak aktif.';
    }
    return locked;
  }

  window.CB_LOCK_LANDSCAPE = tryLockLandscape;

  function mountMobileUI() {
    if (!isMobile || !document.body) return;

    // 1. Mandatory Landscape Blocker Overlay
    if (!document.getElementById('cb-rotate-lock')) {
      const ov = document.createElement('div');
      ov.id = 'cb-rotate-lock';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Gunakan Mode Landscape');
      ov.innerHTML = `
        <div class="cb-rot-card">
          <div class="cb-rot-ico" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="68" height="68" fill="none">
              <rect x="20" y="10" width="24" height="44" rx="5" stroke="#3ce8c6" stroke-width="2.6" fill="rgba(60,232,198,0.1)"/>
              <circle cx="32" cy="48" r="2" fill="#3ce8c6"/>
              <path d="M49 20a18 18 0 0 1 2 18" stroke="#f4b740" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M51 33v6h-6" stroke="#f4b740" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="cb-badge amber">MODE LANDSCAPE WAJIB</span>
          <h2>Putar HP ke Mode Landscape</h2>
          <p>CELLBOUND berjalan jauh lebih lancar dan nyaman di layar <b>mendatar (horizontal)</b> agar tampilan dunia sel 3D, joystick, dan tombol kontrol tidak saling bertumpuk.</p>
          <button type="button" class="cb-btn" id="cb-rot-btn">Layar Penuh &amp; Kunci Landscape</button>
          <p class="cb-rot-note" id="cb-rot-note">Atau putar perangkatmu secara manual ke posisi mendatar.</p>
        </div>
      `;
      document.body.appendChild(ov);
      const btn = ov.querySelector('#cb-rot-btn');
      const note = ov.querySelector('#cb-rot-note');
      if (btn) btn.addEventListener('click', () => tryLockLandscape(note));
    }

    // 2. Subtle Fullscreen Toggle Pill on Mobile (if Fullscreen API is supported)
    const canFs = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
    if (canFs && !document.getElementById('cb-fs-btn')) {
      const fsBtn = document.createElement('button');
      fsBtn.id = 'cb-fs-btn';
      fsBtn.type = 'button';
      fsBtn.setAttribute('aria-label', 'Layar Penuh');
      fsBtn.title = 'Layar Penuh';
      const syncFsIcon = () => {
        const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
        fsBtn.innerHTML = isFs
          ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>'
          : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V5a2 2 0 0 1 2-2h3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M21 16v3a2 2 0 0 1-2 2h-3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/></svg>';
      };
      syncFsIcon();
      fsBtn.addEventListener('click', async () => {
        const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
        if (isFs) {
          try {
            const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
            if (exitFs) await exitFs.call(document);
          } catch {}
        } else {
          await tryLockLandscape();
        }
        syncFsIcon();
      });
      document.addEventListener('fullscreenchange', syncFsIcon);
      document.addEventListener('webkitfullscreenchange', syncFsIcon);
      document.body.appendChild(fsBtn);
    }

    syncOrientationState();
  }

  syncOrientationState();
  window.addEventListener('resize', syncOrientationState);
  window.addEventListener('orientationchange', () => {
    syncOrientationState();
    setTimeout(syncOrientationState, 180);
  });
  if (screen.orientation && screen.orientation.addEventListener) {
    screen.orientation.addEventListener('change', syncOrientationState);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMobileUI, { once: true });
  } else {
    mountMobileUI();
  }
})();
