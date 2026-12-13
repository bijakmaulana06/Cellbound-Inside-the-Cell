// CELLBOUND · Kuis Akhir Murni (15 Soal · 40 Detik/Soal · Skor Maks 100)
// Muncul otomatis setelah Zona 3 selesai, bisa langsung lanjut tanpa menunggu pemain lain.
(() => {
  const SEC_PER_Q = 40;
  const QUESTIONS = [
    {
      q: 'Dalam siklus gameplay utama CELLBOUND: Inside The Cell, urutan alur bermain yang benar adalah...',
      opts: [
        'Discover → Explore → Solve → Interact',
        'Explore → Discover → Interact → Solve',
        'Interact → Explore → Solve → Discover',
        'Explore → Interact → Discover → Solve',
        'Solve → Interact → Discover → Explore',
      ],
      ans: 1,
      exp: 'Siklus utamanya dimulai dari menjelajahi lingkungan sel (Explore), menemukan organel (Discover), mempelajari fungsinya (Interact), lalu menyelesaikan tantangan (Solve).',
    },
    {
      q: 'Pada Zona 1 - The Explorer, struktur dan organel yang diperkenalkan kepada pemain untuk dikenali dan diidentifikasi meliputi...',
      opts: [
        'Ribosom, RE kasar, Badan Golgi, Vesikel',
        'Mitokondria, Lisosom, Peroksisom, Membran sel',
        'Membran sel, Sitoplasma, Nukleus, Nukleolus',
        'Nukleus, Ribosom, Mitokondria, Lisosom',
        'Sitoplasma, Badan Golgi, Vesikel, Peroksisom',
      ],
      ans: 2,
      exp: 'Zona 1 berfokus pada pengenalan struktur dasar dan pusat kendali sel, yaitu membran sel, sitoplasma, nukleus, dan nukleolus.',
    },
    {
      q: 'Di antara organel berikut, manakah yang termasuk ke dalam Zona 2 - The Protein Factory?',
      opts: [
        'Membran sel dan Nukleolus',
        'Mitokondria dan Lisosom',
        'Ribosom dan Retikulum Endoplasma Kasar',
        'Sitoplasma dan Peroksisom',
        'Nukleus dan Lisosom',
      ],
      ans: 2,
      exp: 'Zona 2 - The Protein Factory mencakup ribosom, retikulum endoplasma kasar, badan Golgi, dan vesikel.',
    },
    {
      q: 'Organel yang termasuk ke dalam cakupan Zona 3 - Energy & Recycling adalah...',
      opts: [
        'Mitokondria, Lisosom, Peroksisom',
        'Nukleolus, Ribosom, Lisosom',
        'Membran sel, RE kasar, Peroksisom',
        'Sitoplasma, Badan Golgi, Mitokondria',
        'Nukleus, Vesikel, Lisosom',
      ],
      ans: 0,
      exp: 'Zona 3 membahas penghasil energi dan pengelolaan limbah sel, yang mencakup mitokondria, lisosom, dan peroksisom.',
    },
    {
      q: 'Ketika pemain mendekati organel tertentu di lingkungan sel lalu muncul panel informasi, animasi, serta penjelasan fungsinya (misalnya informasi produksi ATP saat menemukan mitokondria), mekanisme tersebut dinamakan...',
      opts: [
        'Cell Management',
        'Biological Puzzle',
        'Organel Discovery',
        'Multiplayer Co-op',
        'Zone Transition',
      ],
      ans: 2,
      exp: 'Organel Discovery berfokus pada penemuan organel di lingkungan dan penyajian informasi, animasi, serta fungsi organel saat didekati.',
    },
    {
      q: 'Dalam mekanisme Cell Management, sel digambarkan sedang membutuhkan pasokan energi sehingga pemain harus menentukan organel yang berperan menghasilkan ATP. Organel yang tepat dipilih pemain adalah...',
      opts: [
        'Lisosom',
        'Mitokondria',
        'Ribosom',
        'Nukleolus',
        'Vesikel',
      ],
      ans: 1,
      exp: 'Mitokondria berperan dalam menghasilkan energi sel berupa ATP.',
    },
    {
      q: 'Di antara organel berikut, manakah yang termasuk ke dalam Zona 2 - The Protein Factory?',
      opts: [
        'Membran sel dan Nukleolus',
        'Mitokondria dan Lisosom',
        'Ribosom dan Retikulum Endoplasma Kasar',
        'Sitoplasma dan Peroksisom',
        'Nukleus dan Lisosom',
      ],
      ans: 2,
      exp: 'Zona 2 - The Protein Factory mencakup ribosom, retikulum endoplasma kasar, badan Golgi, dan vesikel.',
    },
    {
      q: 'Seorang pemain menemukan struktur yang berfungsi sebagai pembatas antara bagian dalam sel dan lingkungan di sekitarnya. Struktur tersebut berperan mengatur keluar masuknya zat. Struktur apakah yang ditemukan pemain?',
      opts: [
        'Nukleolus',
        'Sitoplasma',
        'Membran sel',
        'Nukleus',
        'Ribosom',
      ],
      ans: 2,
      exp: 'Membran sel merupakan lapisan pembatas sel yang berfungsi melindungi sel sekaligus mengatur pergerakan zat yang masuk dan keluar dari sel.',
    },
    {
      q: 'Ketika pemain menjelajahi bagian dalam sel, ia menemukan cairan seperti gel yang menjadi tempat berbagai organel berada dan menjalankan aktivitasnya. Bagian sel tersebut adalah...',
      opts: [
        'Nukleus',
        'Sitoplasma',
        'Nukleolus',
        'Membran sel',
        'Badan Golgi',
      ],
      ans: 1,
      exp: 'Sitoplasma berada di antara membran sel dan inti sel, menjadi tempat organel berada serta berlangsungnya reaksi metabolisme sel.',
    },
    {
      q: 'Dalam proses pembuatan protein, ribosom membutuhkan informasi berupa kode genetik yang dibawa oleh suatu molekul dari nukleus menuju ribosom. Molekul tersebut adalah...',
      opts: [
        'mRNA',
        'ATP',
        'DNA polimerase',
        'Fosfolipid',
        'Enzim katalase',
      ],
      ans: 0,
      exp: 'mRNA (messenger RNA) membawa salinan informasi genetik dari DNA menuju ribosom sebagai panduan sintesis protein.',
    },
    {
      q: 'Dalam sebuah misi, pemain diminta menemukan organel yang menjadi tempat berlangsungnya proses penerjemahan informasi genetik menjadi rantai polipeptida. Organel tersebut adalah...',
      opts: [
        'Badan Golgi',
        'Vesikel',
        'Ribosom',
        'Lisosom',
        'Mitokondria',
      ],
      ans: 2,
      exp: 'Ribosom merupakan tempat berlangsungnya translasi, yaitu penerjemahan informasi dari mRNA menjadi rangkaian asam amino yang membentuk protein.',
    },
    {
      q: 'Setelah protein dibuat oleh ribosom yang menempel pada suatu organel, protein tersebut masuk ke dalam saluran untuk diproses lebih lanjut. Organel yang dimaksud adalah...',
      opts: [
        'Retikulum Endoplasma Kasar',
        'Nukleolus',
        'Peroksisom',
        'Membran sel',
        'Mitokondria',
      ],
      ans: 0,
      exp: 'Retikulum endoplasma kasar memiliki ribosom pada permukaannya dan berperan dalam sintesis, pelipatan, serta pemrosesan awal protein.',
    },
    {
      q: 'Dalam permainan, pemain harus memilih organel yang berfungsi sebagai pembawa atau pengangkut zat dari satu bagian sel ke bagian lainnya. Organel tersebut berbentuk kantong kecil yang dibatasi membran. Organel apakah itu?',
      opts: [
        'Nukleolus',
        'Vesikel',
        'Ribosom',
        'Nukleus',
        'Peroksisom',
      ],
      ans: 1,
      exp: 'Vesikel adalah kantong kecil bermembran yang mengangkut dan menyimpan berbagai zat, termasuk protein, antar bagian sel.',
    },
    {
      q: 'Pemain mendapatkan tantangan untuk menentukan akibat apabila badan Golgi tidak dapat menjalankan fungsinya dengan baik. Dampak yang paling mungkin terjadi adalah...',
      opts: [
        'Produksi ATP meningkat secara drastis.',
        'DNA tidak dapat disimpan di dalam sel.',
        'Penguraian zat sisa berhenti sepenuhnya.',
        'Pengaturan keluar masuknya zat melalui membran sel terhenti.',
        'Proses modifikasi, penyortiran, dan pengemasan protein terganggu.',
      ],
      ans: 4,
      exp: 'Badan Golgi berperan dalam pemrosesan dan pengemasan protein. Jika terganggu, distribusi protein menuju lokasi yang tepat ikut terganggu.',
    },
    {
      q: 'Dalam sebuah simulasi, pemain melihat bahwa sel membutuhkan energi untuk menjalankan berbagai aktivitasnya. Energi tersebut tersedia dalam bentuk molekul yang digunakan sebagai sumber energi langsung bagi aktivitas sel. Molekul tersebut adalah...',
      opts: [
        'DNA',
        'RNA',
        'ATP',
        'Protein',
        'Glukosa',
      ],
      ans: 2,
      exp: 'ATP (Adenosin Trifosfat) adalah molekul sumber energi langsung yang mendukung metabolisme, transportasi zat, dan aktivitas sel lainnya.',
    },
  ];

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const style = document.createElement('style');
  style.textContent = `
    #fq-ov{position:fixed;inset:0;z-index:42;display:none;align-items:center;justify-content:center;padding:18px;
      background:rgba(8,10,30,.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);overflow-y:auto}
    #fq-ov.is-open{display:flex}
    .fq-card{width:min(680px,96vw);max-height:92dvh;overflow-y:auto;padding:24px 26px;border-radius:26px;
      background:var(--surface-glass-window,rgba(22,24,62,.9));border:1px solid rgba(255,168,240,.32);
      box-shadow:0 28px 70px rgba(4,5,24,.65),0 1px 0 rgba(255,255,255,.18) inset;color:var(--ink-primary,#faf8ff)}
    .fq-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;flex-wrap:wrap}
    .fq-meta{display:flex;align-items:center;gap:10px;font-family:var(--font-display,system-ui);font-size:13px;font-weight:700;letter-spacing:.06em;color:var(--accent-peach,#ffb37b)}
    .fq-score-pill{padding:4px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:var(--ink-primary,#faf8ff);font-size:12.5px;font-variant-numeric:tabular-nums}
    .fq-timer{display:inline-flex;align-items:center;gap:6px;padding:5px 15px;border-radius:999px;
      background:rgba(255,179,123,.2);border:1.5px solid rgba(255,179,123,.68);font-family:var(--font-display,system-ui);
      font-size:24px;font-weight:800;line-height:1.1;color:#ffd59e;font-variant-numeric:tabular-nums;
      box-shadow:0 0 18px rgba(255,160,96,.25)}
    .fq-timer.urgent{background:rgba(255,76,98,.3);border-color:#ff6b7a;color:#ffe6e8;box-shadow:0 0 22px rgba(255,76,98,.55);animation:fqPulse .6s ease-in-out infinite alternate}
    @keyframes fqPulse{from{transform:scale(1)}to{transform:scale(1.06)}}
    .fq-bar{height:7px;border-radius:99px;background:rgba(10,12,34,.7);border:1px solid rgba(255,255,255,.12);overflow:hidden;margin-bottom:16px}
    .fq-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff73f1,#ffb37b);transition:width .25s linear}
    .fq-q{font-size:17px;font-weight:600;line-height:1.55;margin:0 0 16px;color:var(--ink-primary,#faf8ff)}
    .fq-opts{display:flex;flex-direction:column;gap:9px}
    .fq-opt{display:flex;align-items:flex-start;gap:12px;width:100%;padding:12px 15px;border-radius:15px;text-align:left;cursor:pointer;
      background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.13);color:var(--ink-primary,#faf8ff);
      font:500 14.5px/1.45 var(--font-sans,system-ui);transition:border-color .16s,background .16s,transform .12s}
    .fq-opt:hover:not(:disabled){border-color:rgba(255,168,240,.55);background:rgba(255,255,255,.11);transform:translateY(-1px)}
    .fq-opt:disabled{cursor:default}
    .fq-opt .fq-let{flex-shrink:0;width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;
      font-family:var(--font-display,system-ui);font-weight:700;font-size:13px;background:rgba(255,255,255,.1);color:var(--accent-peach,#ffb37b)}
    .fq-opt.ok{background:rgba(46,204,154,.2);border-color:rgba(94,234,212,.75)}
    .fq-opt.ok .fq-let{background:rgba(94,234,212,.28);color:#c8fff4}
    .fq-opt.bad{background:rgba(255,90,114,.22);border-color:rgba(255,107,122,.78)}
    .fq-opt.bad .fq-let{background:rgba(255,107,122,.32);color:#ffe4e8}
    .fq-exp{margin-top:14px;padding:12px 14px;border-radius:14px;background:rgba(12,14,42,.68);border-left:3px solid var(--accent-orchid,#ff73f1);
      font-size:13.5px;line-height:1.55;color:var(--ink-secondary,#cdc6e6);display:none}
    .fq-exp.show{display:block}
    .fq-exp b{color:var(--ink-primary,#faf8ff)}
    .fq-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap}
    .fq-hint{font-size:12.5px;color:var(--ink-secondary,#cdc6e6)}
    @media (max-width:640px){
      .fq-card{padding:16px 15px;border-radius:20px}
      .fq-timer{font-size:19px;padding:4px 12px}
      .fq-q{font-size:15px}
      .fq-opt{padding:10px 12px;font-size:13.5px}
    }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'fq-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = '<div class="fq-card" id="fq-card"></div>';
  document.body.appendChild(ov);

  const cardEl = document.getElementById('fq-card');

  let active = false;
  let fromMp = false;
  let idx = 0;
  let correctCount = 0;
  let answered = false;
  let leftSec = SEC_PER_Q;
  let tickId = null;

  function calcScore() {
    return Math.min(100, Math.round((correctCount / QUESTIONS.length) * 100));
  }

  function clearTick() {
    if (tickId) {
      clearInterval(tickId);
      tickId = null;
    }
  }

  function closeQuiz() {
    clearTick();
    active = false;
    ov.classList.remove('is-open');
  }

  function renderQuestion() {
    clearTick();
    answered = false;
    leftSec = SEC_PER_Q;
    const item = QUESTIONS[idx];
    const scNow = calcScore();

    cardEl.innerHTML = `
      <div class="fq-top">
        <div class="fq-meta">
          <span>KUIS AKHIR · SOAL ${idx + 1}/${QUESTIONS.length}</span>
          <span class="fq-score-pill">Skor: ${scNow}/100</span>
        </div>
        <span class="fq-timer" id="fq-tm">${leftSec}s</span>
      </div>
      <div class="fq-bar"><i id="fq-bf" style="width:100%"></i></div>
      <p class="fq-q">${item.q}</p>
      <div class="fq-opts" id="fq-opts">
        ${item.opts.map((txt, i) => `
          <button type="button" class="fq-opt" data-i="${i}">
            <span class="fq-let">${LETTERS[i]}</span>
            <span>${txt}</span>
          </button>
        `).join('')}
      </div>
      <div class="fq-exp" id="fq-exp"></div>
      <div class="fq-foot">
        <span class="fq-hint" id="fq-hint">Pilih jawaban A–E dalam 40 detik.</span>
        <button type="button" class="cb-btn" id="fq-next" style="display:none">${idx + 1 < QUESTIONS.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</button>
      </div>
    `;

    const optsEl = document.getElementById('fq-opts');
    optsEl.querySelectorAll('.fq-opt').forEach((btn) => {
      btn.onclick = () => selectAnswer(+btn.dataset.i);
    });
    const nextBtn = document.getElementById('fq-next');
    if (nextBtn) nextBtn.onclick = goNext;

    const tmEl = document.getElementById('fq-tm');
    const bfEl = document.getElementById('fq-bf');
    const t0 = performance.now();
    tickId = setInterval(() => {
      if (answered) {
        clearTick();
        return;
      }
      const elapsed = (performance.now() - t0) / 1000;
      const rem = Math.max(0, SEC_PER_Q - elapsed);
      const sec = Math.ceil(rem);
      if (sec !== leftSec) {
        leftSec = sec;
        if (tmEl) {
          tmEl.textContent = leftSec + 's';
          tmEl.classList.toggle('urgent', leftSec <= 10);
        }
      }
      if (bfEl) bfEl.style.width = ((rem / SEC_PER_Q) * 100).toFixed(1) + '%';
      if (rem <= 0) {
        clearTick();
        selectAnswer(-1);
      }
    }, 120);
  }

  function selectAnswer(choice) {
    if (answered) return;
    answered = true;
    clearTick();

    const item = QUESTIONS[idx];
    const ok = choice === item.ans;
    if (ok) {
      correctCount++;
      if (window.CB_SFX) window.CB_SFX.correct();
    } else {
      if (window.CB_SFX) window.CB_SFX.wrong();
    }

    const optsEl = document.getElementById('fq-opts');
    if (optsEl) {
      optsEl.querySelectorAll('.fq-opt').forEach((btn) => {
        const bi = +btn.dataset.i;
        btn.disabled = true;
        if (bi === item.ans) btn.classList.add('ok');
        else if (bi === choice) btn.classList.add('bad');
      });
    }

    const expEl = document.getElementById('fq-exp');
    if (expEl) {
      const status = ok
        ? '<b>Benar.</b> '
        : (choice < 0 ? `<b>Waktu habis.</b> Jawaban benar: <b>${LETTERS[item.ans]}</b>. ` : `<b>Belum tepat.</b> Jawaban benar: <b>${LETTERS[item.ans]}</b>. `);
      expEl.innerHTML = status + item.exp;
      expEl.classList.add('show');
    }

    const scorePill = cardEl.querySelector('.fq-score-pill');
    if (scorePill) scorePill.textContent = `Skor: ${calcScore()}/100`;

    const hintEl = document.getElementById('fq-hint');
    if (hintEl) hintEl.textContent = 'Langsung lanjut ke soal berikutnya tanpa menunggu.';

    const nextBtn = document.getElementById('fq-next');
    if (nextBtn) {
      nextBtn.style.display = 'inline-flex';
      nextBtn.focus();
    }
  }

  function goNext() {
    if (!answered) return;
    idx++;
    if (idx < QUESTIONS.length) {
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    clearTick();
    const finalScore = calcScore();
    if (window.CB_SFX) window.CB_SFX.win();
    if (window.CB_PROGRESS) window.CB_PROGRESS.recordZone('qf', finalScore);
    if (fromMp && window.mpZoneDone) {
      closeQuiz();
      window.mpZoneDone(4, finalScore);
      return;
    }

    const sumHtml = window.CB_PROGRESS ? window.CB_PROGRESS.summaryHtml() : '';
    const grade = finalScore >= 85 ? 'Sangat Baik' : finalScore >= 70 ? 'Baik' : finalScore >= 50 ? 'Cukup' : 'Perlu Latihan';
    cardEl.innerHTML = `
      <div class="fq-top">
        <div class="fq-meta"><span>KUIS AKHIR SELESAI · ${grade.toUpperCase()}</span></div>
        <span class="fq-timer" style="background:rgba(94,234,212,.18);border-color:rgba(94,234,212,.6);color:#c2fff4">${finalScore}/100</span>
      </div>
      <p class="fq-q" style="margin-bottom:10px">Kamu menjawab benar <b>${correctCount} dari ${QUESTIONS.length} soal</b>.</p>
      ${sumHtml}
      <div class="fq-foot" style="margin-top:18px">
        <a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…"><span>Layar Utama</span></a>
        <div style="display:flex;gap:8px">
          <button type="button" class="cb-btn cb-btn-ghost" id="fq-retry">Ulangi Kuis</button>
          <button type="button" class="cb-btn" id="fq-done">Kembali ke Zona 1</button>
        </div>
      </div>
    `;
    const rBtn = document.getElementById('fq-retry');
    if (rBtn) rBtn.onclick = () => startFinalQuiz(fromMp);
    const dBtn = document.getElementById('fq-done');
    if (dBtn) dBtn.onclick = () => {
      closeQuiz();
      if (typeof phase !== 'undefined') phase = 'explore';
      const hud = document.getElementById('hud');
      if (hud) hud.style.display = '';
    };
  }

  function startFinalQuiz(isMp = false) {
    if (window.stopVoice) window.stopVoice();
    if (typeof close === 'function') close();
    active = true;
    fromMp = !!isMp;
    idx = 0;
    correctCount = 0;
    answered = false;
    if (typeof phase !== 'undefined') phase = 'panel';
    const hud = document.getElementById('hud');
    if (hud) hud.style.display = 'none';
    const act = document.getElementById('act');
    if (act) act.classList.remove('is-visible');
    ov.classList.add('is-open');
    renderQuestion();
  }

  addEventListener('keydown', (e) => {
    if (!active) return;
    const k = e.key.toLowerCase();
    if (!answered) {
      const map = { a: 0, b: 1, c: 2, d: 3, e: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };
      if (k in map) {
        e.preventDefault();
        selectAnswer(map[k]);
      }
    } else if (k === 'enter' || k === ' ') {
      e.preventDefault();
      goNext();
    }
  });

  window.startFinalQuiz = startFinalQuiz;
  window.closeFinalQuiz = closeQuiz;
  window.isFinalQuizActive = () => active;
})();
