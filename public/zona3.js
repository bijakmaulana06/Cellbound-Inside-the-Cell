// CELLBOUND - Zona 3: Floor is Lava (Eksperimental)
// Berjalan langsung di atas platform 3D Zona 1 (index.html) tanpa menduplikasi dunia sel.
(() => {
  const PROMPTS = [
    {
      id: 'mitokondria',
      prompt: 'Sel otot kehabisan energi! Lari ke organel penghasil <b>ATP terbanyak</b>!',
      fact: 'Mitokondria menghasilkan sebagian besar ATP sel lewat respirasi aerob.',
    },
    {
      id: 'peroksisom',
      prompt: 'Sitoplasma banjir <b>H₂O₂ beracun</b>! Lari ke organel penetral peroksida!',
      fact: 'Peroksisom punya enzim katalase untuk mengubah H₂O₂ menjadi air dan oksigen.',
    },
    {
      id: 'lisosom',
      prompt: 'Organel rusak menumpuk! Lari ke pusat <b>pencernaan intrasel</b>!',
      fact: 'Lisosom berisi enzim hidrolitik untuk mencerna sampah sel dan autofagi.',
    },
    {
      id: 'nukleus',
      prompt: 'Butuh cetak biru DNA! Lari ke <b>pusat kendali sel</b>!',
      fact: 'Nukleus menyimpan DNA dan mengatur seluruh aktivitas sel.',
    },
    {
      id: 'ribosom',
      prompt: 'mRNA baru tiba! Lari ke struktur kecil <b>perakit protein</b>!',
      fact: 'Ribosom menerjemahkan mRNA menjadi rantai polipeptida.',
    },
    {
      id: 'rer',
      prompt: 'Protein baru perlu dilipat! Lari ke kantung pipih yang <b>ditempeli ribosom</b>!',
      fact: 'RE Kasar memproses dan melipat protein baru dari ribosom yang menempel.',
    },
    {
      id: 'rehalus',
      prompt: 'Sel butuh lipid & detoks obat! Lari ke retikulum <b>tanpa ribosom</b>!',
      fact: 'RE Halus berperan membuat lipid dan membantu detoksifikasi zat kimia.',
    },
    {
      id: 'golgi',
      prompt: 'Protein siap dikemas & dikirim! Lari ke <b>tumpukan sisterna penyortir</b>!',
      fact: 'Badan Golgi memodifikasi, menyortir, dan mengemas protein ke vesikel.',
    },
    {
      id: 'vesikel',
      prompt: 'Butuh kurir antar organel! Lari ke <b>kantung kecil pengangkut zat</b>!',
      fact: 'Vesikel mengangkut protein dan zat dari RE ke Golgi hingga ke membran.',
    },
    {
      id: 'membran',
      prompt: 'Zat harus keluar-masuk selektif! Lari ke <b>kanal protein di gerbang sel</b>!',
      fact: 'Membran sel bersifat selektif permeabel untuk mengatur lalu lintas zat.',
    },
    {
      id: 'sentriol',
      prompt: 'Sel bersiap membelah! Lari ke organel pembentuk <b>benang spindel</b>!',
      fact: 'Sentriol membentuk benang spindel dan mengatur mikrotubulus saat pembelahan.',
    },
  ];

  const TOTAL_ROUNDS = 10;
  const POINTS_PER_SAFE = 10;
  const RUN_SEC = 10;
  const LAVA_SEC = 3.8;

  // Style HUD untuk Floor is Lava
  const st = document.createElement('style');
  st.textContent = `
    #z3u{position:fixed;inset:0;pointer-events:none;display:none;z-index:20}
    #z3u>*{pointer-events:auto}
    .z3top{position:fixed;top:calc(14px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);
      width:min(560px,92vw);background:var(--surface-1-alpha,rgba(24,26,68,.78));border:1px solid rgba(255,156,110,.42);border-radius:var(--r-lg,22px);
      padding:12px 18px;text-align:center;box-shadow:var(--shadow-float,0 14px 36px rgba(4,6,24,.46));backdrop-filter:blur(16px)}
    .z3top.warn{border-color:var(--state-danger,#ff6b7a);background:rgba(72,18,40,.92)}
    .z3top.lava{border-color:#ff5a36;background:rgba(92,20,24,.94)}
    .z3meta{display:flex;justify-content:space-between;align-items:center;gap:10px;font-family:var(--font-display,system-ui);font-size:12.5px;color:var(--accent-peach,#ffb37b);letter-spacing:.05em;font-weight:700;margin-bottom:6px;font-variant-numeric:tabular-nums}
    #z3-tm{display:inline-flex;align-items:center;padding:3px 12px;border-radius:999px;background:rgba(255,179,123,.2);border:1.5px solid rgba(255,179,123,.65);font-size:21px;font-weight:800;line-height:1.1;color:#ffd59e;letter-spacing:.03em;box-shadow:0 0 14px rgba(255,160,96,.25)}
    .z3top.warn #z3-tm,.z3top.lava #z3-tm{background:rgba(255,76,98,.32);border-color:#ff6b7a;color:#ffe6e8;box-shadow:0 0 20px rgba(255,76,98,.55)}
    .z3top.warn .z3meta,.z3top.lava .z3meta{color:var(--state-danger,#ff6b7a)}
    .z3prompt{font-size:15px;line-height:1.45;color:var(--ink-primary,#faf8ff)}
    .z3bar{height:7px;background:rgba(10,12,34,.65);border:1px solid rgba(255,255,255,.14);border-radius:99px;overflow:hidden;margin-top:9px}
    .z3bar i{display:block;height:100%;width:100%;background:var(--grad-bar,#ff73f1);box-shadow:0 0 12px rgba(255,115,241,.65);transform-origin:left center;will-change:transform}
    .z3top.warn .z3bar i,.z3top.lava .z3bar i{background:linear-gradient(90deg,#ff5e6c,#ff8e52)}
    .z3nav{position:fixed;left:14px;top:calc(14px + env(safe-area-inset-top,0px));display:flex;gap:8px;align-items:center}
    .z3sc{position:fixed;right:14px;top:calc(14px + env(safe-area-inset-top,0px));background:var(--surface-1-alpha,rgba(24,26,68,.78));
      border:1px solid var(--border-subtle,rgba(255,255,255,.15));border-radius:var(--r-lg,22px);padding:9px 16px;font-size:12px;text-align:right;font-variant-numeric:tabular-nums;box-shadow:var(--shadow-float);backdrop-filter:blur(16px)}
    .z3sc span{font-family:var(--font-display,system-ui);font-weight:700;letter-spacing:.05em;color:var(--ink-secondary,#cdc6e6)}
    .z3sc b{display:block;font-family:var(--font-display,system-ui);font-size:21px;background:var(--grad-wordmark);-webkit-background-clip:text;background-clip:text;color:transparent;line-height:1.15;margin:2px 0}
    @media (max-width:640px){.z3top{top:calc(62px + env(safe-area-inset-top,0px));padding:10px 12px}.z3prompt{font-size:13.5px}}
    html.cb-mobile .z3nav{left:calc(8px + env(safe-area-inset-left,0px));top:calc(6px + env(safe-area-inset-top,0px));gap:5px}
    html.cb-mobile .z3nav .cb-nav-btn{min-height:28px;padding:3px 7px;font-size:10.5px}
    html.cb-mobile .z3top{top:calc(6px + env(safe-area-inset-top,0px));width:min(380px,54vw);padding:5px 10px;border-radius:14px;pointer-events:none}
    html.cb-mobile .z3meta{font-size:9.5px;margin-bottom:2px}
    html.cb-mobile #z3-tm{font-size:14px;padding:1px 7px}
    html.cb-mobile .z3prompt{font-size:11.5px;line-height:1.28}
    html.cb-mobile .z3bar{margin-top:4px;height:4px}
    html.cb-mobile .z3sc{right:calc(8px + env(safe-area-inset-right,0px));top:calc(6px + env(safe-area-inset-top,0px));padding:4px 8px;border-radius:12px;font-size:9.5px;pointer-events:none}
    html.cb-mobile .z3sc b{font-size:14px;margin:0}
    html.cb-mobile .z3sc #z3-sv{font-size:9.5px !important}
    body.z3-active #mp-board{top:calc(114px + env(safe-area-inset-top,0px)) !important;right:14px !important}
    html.cb-mobile body.z3-active #mp-board{display:none !important}
  `;
  document.head.appendChild(st);

  const ICO_BK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></svg>`;
  const ui = document.createElement('div');
  ui.id = 'z3u';
  ui.innerHTML = `
    <div class="z3nav"><a class="cb-nav-btn is-back z3home" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Layar Utama</span></a><button class="cb-nav-btn is-back z3back" id="z3-exit" type="button">${ICO_BK}<span>Zona 1</span></button></div>
    <div class="z3top" id="z3-box">
      <div class="z3meta"><span id="z3-rd">RONDE 1/10 · FLOOR IS LAVA</span><span id="z3-tm">10s</span></div>
      <div class="z3prompt" id="z3-pr">Bersiap…</div>
      <div class="z3bar"><i id="z3-bf"></i></div>
    </div>
    <div class="z3sc"><span>SKOR</span><b id="z3-sc">0</b><span id="z3-sv" style="font-size:12px;color:var(--ink-secondary)">Selamat: 0/0</span></div>
  `;
  document.body.appendChild(ui);

  // Cache elemen DOM Zona 3 agar loop 60fps bebas DOM query & layout thrashing di mobile
  const isMobZ3 = !!(window.CB_PERF && window.CB_PERF.isMobile);
  const elBox = $('z3-box');
  const elRd = $('z3-rd');
  const elPr = $('z3-pr');
  const elTm = $('z3-tm');
  const elBf = $('z3-bf');
  const elSc = $('z3-sc');
  const elSv = $('z3-sv');
  let _lastSec = -1;
  let _warnApplied = false;
  let _z3Frame = 0;

  // Partikel bara api lava di lantai sitoplasma
  const EMBER_N = (window.CB_PERF && window.CB_PERF.emberCount) || 220;
  const emberGeo = new T.BufferGeometry();
  const emberPos = new Float32Array(EMBER_N * 3);
  const emberSpd = new Float32Array(EMBER_N);
  for (let i = 0; i < EMBER_N; i++) {
    const a = Math.random() * 6.283;
    const r = Math.sqrt(Math.random());
    emberPos.set([Math.cos(a) * r * (A - 1), Math.random() * 4, Math.sin(a) * r * (B - 1)], i * 3);
    emberSpd[i] = 1.8 + Math.random() * 3.2;
  }
  emberGeo.setAttribute('position', new T.BufferAttribute(emberPos, 3));
  const embers = new T.Points(
    emberGeo,
    new T.PointsMaterial({
      color: 0xff6e2e,
      size: 0.42,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
  );
  embers.visible = false;
  S.add(embers);

  // State game
  let active = false;
  let state = 'idle'; // 'idle' | 'run' | 'lava' | 'done'
  let order = [];
  let ri = 0;
  let timer = 0;
  let score = 0;
  let safeCount = 0;
  let mistakes = [];
  let bounceT = 0;
  let origGroundCol = null;
  let origGroundEmi = null;
  let origGroundEmiInt = 1;
  let origFogCol = null;

  const baseCol = new T.Color();
  const warnCol = new T.Color(0x9a3610);
  const lavaCol = new T.Color(0xff3812);
  const lavaEmi = new T.Color(0xd62400);
  const origFog = new T.Color(0x04202e);
  const lavaFog = new T.Color(0x3a0e08);

  function nearestOrganelle() {
    let best = null;
    let bestD = 1e9;
    for (const o of IT) {
      if (o.id === 'nukleolus') continue;
      for (const p of o.pts || [o.pos]) {
        const d = Math.hypot(P.position.x - p.x, P.position.z - p.z);
        if (d <= o.range + 1.1 && d < bestD) {
          bestD = d;
          best = o;
        }
      }
    }
    return best;
  }

  function restoreWorldVisuals() {
    if (origGroundCol) ground.material.color.copy(origGroundCol);
    if (origGroundEmi) ground.material.emissive.copy(origGroundEmi);
    ground.material.emissiveIntensity = origGroundEmiInt;
    if (origFogCol) S.fog.color.copy(origFogCol);
    embers.visible = false;
    for (const o of IT) {
      o.rs.forEach((r) => {
        r.material.color.set(o.found ? 0x4ff0d0 : 0xffb347);
        r.material.opacity = 0.7;
      });
    }
  }

  function updateScoreUi() {
    elSc.textContent = score;
    elSv.textContent = `Selamat: ${safeCount}/${Math.min(ri + (state === 'lava' ? 1 : 0), order.length)}`;
  }

  function nextRound() {
    if (ri >= order.length) {
      finishLava();
      return;
    }
    const q = order[ri];
    state = 'run';
    timer = RUN_SEC;
    _lastSec = RUN_SEC;
    _warnApplied = false;
    elBox.className = 'z3top';
    elRd.textContent = `RONDE ${ri + 1}/${order.length} · FLOOR IS LAVA`;
    elPr.innerHTML = q.prompt;
    elTm.textContent = `⏱ ${RUN_SEC}s`;
    elBf.style.transform = 'scaleX(1)';
    embers.visible = false;
    updateScoreUi();

    // Tampilkan semua ring organel dengan warna netral (tanpa membocorkan jawaban)
    for (const o of IT) {
      if (o.id === 'nukleolus') continue;
      o.bs.forEach((b) => (b.visible = false));
      o.rs.forEach((r) => {
        r.visible = true;
        r.material.color.set(0x4ff0d0);
        r.material.opacity = 0.45;
      });
    }
  }

  function eruptLava() {
    state = 'lava';
    timer = LAVA_SEC;
    const q = order[ri];
    const targetOrg = byId(q.id);
    const standing = nearestOrganelle();
    const isSafe = standing && standing.id === q.id;

    elBox.className = 'z3top lava';
    elTm.textContent = 'LAVA!';
    elBf.style.transform = 'scaleX(0)';
    embers.visible = true;

    // Sorot organel yang aman dengan hijau menyala
    if (targetOrg) {
      targetOrg.rs.forEach((r) => {
        r.material.color.set(0x6bffb0);
        r.material.opacity = 1;
      });
      for (const p of targetOrg.pts || [targetOrg.pos]) {
        burst(p, targetOrg.rr);
      }
    }

    if (window.CB_SFX) window.CB_SFX.lavaErupt();
    if (isSafe) {
      if (window.CB_SFX) window.CB_SFX.correct();
      score += POINTS_PER_SAFE;
      safeCount++;
      if (window.charCelebrate) window.charCelebrate();
      toast(`<b>SELAMAT!</b> Kamu berdiri di <b>${targetOrg.name}</b> (+${POINTS_PER_SAFE} poin).`, false, 3400);
    } else {
      if (window.CB_SFX) window.CB_SFX.wrong();
      bounceT = 0.9;
      const stoodTxt = standing ? `Kamu di <b>${standing.name}</b>.` : 'Kamu masih di lantai sitoplasma!';
      mistakes.push({
        target: targetOrg ? targetOrg.name : q.id,
        stood: standing ? standing.name : 'Lantai sitoplasma',
        fact: q.fact,
      });
      toast(
        `<b>KENA LAVA!</b> ${stoodTxt} Yang aman: <b>${targetOrg ? targetOrg.name : q.id}</b>. ${q.fact}`,
        true,
        3600
      );
    }
    updateScoreUi();
  }

  function finishLava() {
    state = 'done';
    active = false;
    restoreWorldVisuals();
    document.body.classList.remove('z3-active');
    ui.style.display = 'none';
    phase = 'panel';

    if (window.CB_SFX) window.CB_SFX.win();
    if (window.CB_PROGRESS) window.CB_PROGRESS.recordZone('z3', score);
    if (MP) {
      if (window.mpReportZoneScore) window.mpReportZoneScore(3, score);
      if (window.startFinalQuiz) {
        window.startFinalQuiz(true);
        return;
      }
      if (window.mpZoneDone) {
        window.mpZoneDone(3, score);
        return;
      }
    }
    const sumHtml = window.CB_PROGRESS ? window.CB_PROGRESS.summaryHtml() : '';
    const stars = safeCount >= 8 ? '3/3 Bintang' : safeCount >= 5 ? '2/3 Bintang' : '1/3 Bintang';
    const reviewHtml = mistakes.length
      ? `<div class="fact" style="border-color:var(--accent-amber);max-height:24vh;overflow:auto"><div><b>Catatan cepat (${mistakes.length} ronde kena lava):</b><br>${mistakes
          .map((m) => `• Harusnya <b>${m.target}</b> (tadi di ${m.stood}): ${m.fact}`)
          .join('<br>')}</div></div>`
      : `<div class="fact"><span>Hebat! Kamu selamat di semua 10 ronde tanpa kena lava sekali pun.</span></div>`;

    card(`
      <div class="card-head"><h2>Skor ${score}/100</h2><span class="cb-badge amber">ZONA 3 SELESAI · ${stars}</span></div>
      <p>Kamu selamat di <b>${safeCount} dari ${order.length} ronde</b> (+10 poin/ronde). Lanjutkan ke <b>Kuis Akhir (15 Soal)</b> untuk melengkapi skormu.</p>
      ${sumHtml}
      ${reviewHtml}
      <div class="row">
        <button class="alt" id="z3-again" type="button">Ulangi Zona 3</button>
        <button id="z3-to-fq" style="margin-left:auto">Lanjut ke Kuis Akhir (15 Soal)</button>
      </div>
      <div class="cb-card-foot">
        <button class="cb-nav-btn is-back" id="z3-to-z1" type="button">${ICO_BK}<span>Jelajah Zona 1</span></button>
        <a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Layar Utama</span></a>
      </div>
    `);
    $('z3-again').onclick = () => startZone3();
    $('z3-to-z1').onclick = () => exitZone3();
    const fqBtn = $('z3-to-fq');
    if (fqBtn) fqBtn.onclick = () => { close(); if (window.startFinalQuiz) window.startFinalQuiz(false); };
  }

  function _runStartZone3() {
    if (window.stopVoice) window.stopVoice();
    if (window.exitZone2Silent) window.exitZone2Silent();
    if (!origGroundCol) {
      origGroundCol = ground.material.color.clone();
      origGroundEmi = ground.material.emissive.clone();
      origGroundEmiInt = ground.material.emissiveIntensity || 1;
      origFogCol = S.fog.color.clone();
    }
    active = true;
    order = PROMPTS.slice().sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS);
    ri = 0;
    score = 0;
    safeCount = 0;
    mistakes = [];
    bounceT = 0;

    close();
    phase = 'explore';
    $('hud').style.display = 'none';
    $('act').classList.remove('is-visible');
    $('q').style.display = 'none';
    document.body.classList.add('z3-active');
    ui.style.display = 'block';
    embers.visible = true;
    nextRound();
  }

  function showZone3Locked() {
    phase = 'panel';
    const p = window.CB_PROGRESS ? window.CB_PROGRESS.get() : { z1Done: false, z2Done: false };
    const reason = window.CB_PROGRESS ? window.CB_PROGRESS.lockReason(3) : 'Selesaikan Zona 1 dan Zona 2 terlebih dahulu.';
    const nextAction = !p.z1Done
      ? `<button id="z3-go-req" style="margin-left:auto">Mulai Zona 1</button>`
      : `<button id="z3-go-req" style="margin-left:auto">Lanjut ke Zona 2</button>`;
    card(`
      <div class="card-head"><h2>Zona 3 Terkunci</h2><span class="cb-badge danger">BELUM TERBUKA</span></div>
      <p>${reason}</p>
      <div class="fact"><span>Selesaikan misi secara berurutan: <b>Zona 1 → Zona 2 → Zona 3</b>.</span></div>
      <div class="row">
        <a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Layar Utama</span></a>
        ${nextAction}
      </div>
    `);
    const btn = $('z3-go-req');
    if (btn) {
      btn.onclick = () => {
        close();
        if (!p.z1Done) {
          if (window.openCharMenu) window.openCharMenu(false);
          else phase = 'explore';
        } else if (window.startZone2) {
          window.startZone2();
        }
      };
    }
  }

  function startZone3(fromMp = false) {
    if (!fromMp && window.CB_PROGRESS && !window.CB_PROGRESS.isZoneUnlocked(3)) {
      showZone3Locked();
      return;
    }
    if (window.cbTransitionSwap) window.cbTransitionSwap('Zona 3 · Floor is Lava', _runStartZone3);
    else _runStartZone3();
  }

  function _runExitZone3() {
    active = false;
    state = 'idle';
    restoreWorldVisuals();
    document.body.classList.remove('z3-active');
    ui.style.display = 'none';
    $('hud').style.display = '';
    const actBtn = $('act');
    if (actBtn) actBtn.style.display = '';
    close();
    phase = 'explore';
  }

  function exitZone3() {
    if (window.cbTransitionSwap) window.cbTransitionSwap('Zona 1 · The Explorer', _runExitZone3);
    else _runExitZone3();
  }

  function showZone3Intro() {
    if (window.stopVoice) window.stopVoice();
    if (window.CB_PROGRESS && !window.CB_PROGRESS.isZoneUnlocked(3)) {
      showZone3Locked();
      return;
    }
    phase = 'intro';
    card(`
      <div class="card-head"><h2>Floor is Lava: Inside the Cell</h2><span class="cb-badge amber">ZONA 3 · 10 RONDE</span></div>
      <p>Baca petunjuk fungsi sel di atas layar, lalu <b>lari ke organel yang tepat sebelum waktu habis</b>. Tiap ronde selamat bernilai <b>+10 poin</b> (maks. 100).</p>
      <div class="fact"><span>Saat hitungan habis, lantai sitoplasma berubah menjadi <b>lava</b>. Kontrol sama seperti Zona 1 (WASD / klik lantai / joystick).</span></div>
      <div class="row">
        <button class="alt" id="z3-char">Pilih Karakter</button>
        <button id="z3-play" style="margin-left:auto">Mulai Floor is Lava</button>
      </div>
      <div class="cb-card-foot">
        <a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Layar Utama</span></a>
      </div>
    `);
    $('z3-play').onclick = () => startZone3();
    $('z3-char').onclick = () => {
      if (window.openCharMenu) {
        window.openCharMenu(true);
        const goBtn = $('go');
        if (goBtn) {
          goBtn.textContent = 'Lanjut ke Floor is Lava';
          goBtn.onclick = () => startZone3();
        }
      }
    };
  }

  $('z3-exit').onclick = () => exitZone3();
  window.startZone3 = startZone3;
  window.exitZone3Silent = _runExitZone3;
  window.z3isActive = () => active;

  window.z3Tick = (dt, t) => {
    if (!active) return;
    _z3Frame++;

    // Sembunyikan tombol E & label nama organel Zona 1 hanya bila belum tersembunyi (hindari DOM write tiap frame)
    const actBtn = $('act');
    if (actBtn && actBtn.style.display !== 'none') actBtn.style.display = 'none';
    for (const o of IT) {
      if (o.el && o.el.style.display !== 'none') { o.el.style.display = 'none'; o._vis = false; }
    }

    // Animasi terpental lucu jika kena lava
    if (bounceT > 0) {
      bounceT = Math.max(0, bounceT - dt);
      const frac = 1 - bounceT / 0.9;
      P.position.y = Math.sin(frac * Math.PI) * 3.4;
    }

    if (state === 'run') {
      timer -= dt;
      const fracBar = Math.max(0, Math.min(1, timer / RUN_SEC));
      elBf.style.transform = `scaleX(${fracBar.toFixed(3)})`;
      const secNow = Math.max(0, Math.ceil(timer));
      if (secNow !== _lastSec) {
        _lastSec = secNow;
        elTm.textContent = `⏱ ${secNow}s`;
        if (timer <= 3 && secNow > 0 && window.CB_SFX) window.CB_SFX.lavaWarn();
      }

      // Peringatan visual di 3 detik terakhir
      if (timer <= 3) {
        if (!_warnApplied) { elBox.className = 'z3top warn'; _warnApplied = true; }
        const w = (3 - Math.max(0, timer)) / 3;
        const pulse = 0.5 + 0.5 * Math.sin(t * 16);
        baseCol.copy(origGroundCol).lerp(warnCol, w * (0.4 + 0.6 * pulse));
        ground.material.color.copy(baseCol);
        ground.material.emissive.copy(origGroundEmi).lerp(lavaEmi, w * 0.45 * pulse);
        embers.material.opacity = w * 0.45;
        if (!embers.visible) embers.visible = true;
      } else {
        if (embers.visible) {
          ground.material.color.copy(origGroundCol);
          ground.material.emissive.copy(origGroundEmi);
          embers.material.opacity = 0;
          embers.visible = false;
        }
      }

      if (timer <= 0) {
        eruptLava();
      }
    } else if (state === 'lava') {
      timer -= dt;
      const pulse = 0.8 + 0.2 * Math.sin(t * 12);
      ground.material.color.copy(lavaCol);
      ground.material.emissive.copy(lavaEmi);
      ground.material.emissiveIntensity = 1.45 * pulse;
      S.fog.color.lerp(lavaFog, Math.min(1, dt * 6));
      embers.material.opacity = 0.9;
      if (!embers.visible) embers.visible = true;

      if (timer <= 0) {
        S.fog.color.copy(origFog);
        ground.material.emissiveIntensity = origGroundEmiInt;
        ri++;
        nextRound();
      }
    }

    // Update partikel bara api lava hanya saat terlihat (30Hz di mobile untuk hemat upload buffer GPU)
    if (embers.visible && embers.material.opacity > 0.01) {
      if (!isMobZ3 || (_z3Frame & 1) === 0) {
        const stepDt = isMobZ3 ? dt * 2 : dt;
        const arr = emberGeo.attributes.position.array;
        for (let i = 0; i < EMBER_N; i++) {
          arr[i * 3 + 1] += emberSpd[i] * stepDt;
          if (arr[i * 3 + 1] > 6) arr[i * 3 + 1] = 0.2;
        }
        emberGeo.attributes.position.needsUpdate = true;
      }
    }
  };

  // Otomatis tampilkan kartu Zona 3 bila diakses dari /zona3 atau /play?go=zona3
  const isZ3Url =
    location.pathname === '/zona3' ||
    new URLSearchParams(location.search).get('go') === 'zona3';
  if (isZ3Url) {
    setTimeout(showZone3Intro, 60);
  }
})();
