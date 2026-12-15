// CELLBOUND · Kuis Akhir (15 Soal · 40 Detik/Soal · Skor Maks 100)
(() => {
  const SEC_PER_Q = 40;
  const QUESTIONS = [
    {
      q: 'Di dalam sel terdapat organel yang berfungsi sebagai pusat pengendali seluruh aktivitas sel. Organel ini juga menyimpan sebagian besar informasi genetik dalam bentuk DNA. Organel apakah yang dimaksud?',
      opts: ['Ribosom', 'Mitokondria', 'Nukleus', 'Badan Golgi', 'Lisosom'],
      ans: 2,
      exp: 'Nukleus atau inti sel merupakan pusat pengendali aktivitas sel. Organel ini menyimpan materi genetik berupa DNA yang mengatur berbagai proses kehidupan sel.',
    },
    {
      q: 'Sel membutuhkan energi untuk melakukan berbagai aktivitas, seperti pertumbuhan, pembelahan, dan transportasi zat. Organel yang berperan menghasilkan sebagian besar energi dalam bentuk ATP adalah ...',
      opts: ['Lisosom', 'Mitokondria', 'Ribosom', 'Badan Golgi', 'Nukleolus'],
      ans: 1,
      exp: 'Mitokondria merupakan tempat berlangsungnya respirasi seluler yang menghasilkan ATP. ATP digunakan sebagai sumber energi untuk menjalankan berbagai aktivitas sel.',
    },
    {
      q: 'Dalam proses pembentukan protein, terdapat organel kecil yang tersusun atas RNA dan protein. Organel ini menjadi tempat berlangsungnya proses translasi. Organel apakah yang dimaksud?',
      opts: ['Lisosom', 'Peroksisom', 'Mitokondria', 'Ribosom', 'Vakuola'],
      ans: 3,
      exp: 'Ribosom merupakan organel yang berfungsi sebagai tempat sintesis protein. Pada organel ini, informasi genetik yang dibawa oleh mRNA diterjemahkan menjadi rangkaian asam amino.',
    },
    {
      q: 'Protein yang telah disintesis oleh ribosom perlu mengalami proses modifikasi, penyortiran, dan pengemasan sebelum dikirim ke bagian sel tertentu. Organel yang menjalankan fungsi tersebut adalah ...',
      opts: ['Badan Golgi', 'Nukleus', 'Mitokondria', 'Lisosom', 'Sentriol'],
      ans: 0,
      exp: 'Badan Golgi berfungsi memodifikasi, menyortir, dan mengemas protein maupun lipid. Organel ini juga membantu mengirimkan zat ke bagian sel yang membutuhkan.',
    },
    {
      q: 'Pada sel terdapat organel yang memiliki membran berlipat-lipat dan berfungsi sebagai tempat sintesis lipid serta membantu proses detoksifikasi zat berbahaya. Organel tersebut adalah ...',
      opts: ['Retikulum Endoplasma Kasar', 'Ribosom', 'Retikulum Endoplasma Halus', 'Nukleolus', 'Lisosom'],
      ans: 2,
      exp: 'Retikulum endoplasma halus merupakan organel yang tidak memiliki ribosom pada permukaannya. Fungsinya antara lain menyintesis lipid, membantu metabolisme karbohidrat, dan melakukan detoksifikasi zat tertentu.',
    },
    {
      q: 'Retikulum endoplasma kasar memiliki permukaan yang dipenuhi oleh ribosom. Keberadaan ribosom tersebut berkaitan erat dengan fungsi organel dalam ...',
      opts: [
        'Menghasilkan energi melalui respirasi sel',
        'Menyimpan informasi genetik',
        'Menguraikan zat sisa sel',
        'Mengatur pembelahan sel',
        'Membantu sintesis dan pemrosesan protein',
      ],
      ans: 4,
      exp: 'Retikulum endoplasma kasar memiliki ribosom yang menempel pada permukaannya. Organel ini berperan dalam sintesis, pelipatan, dan pemrosesan awal protein yang akan dikirim ke bagian sel lainnya.',
    },
    {
      q: 'Di dalam sel terdapat organel yang mengandung enzim hidrolitik untuk mencerna zat asing, organel yang rusak, dan sisa-sisa metabolisme. Organel yang memiliki fungsi tersebut adalah ...',
      opts: ['Ribosom', 'Lisosom', 'Mitokondria', 'Badan Golgi', 'Nukleolus'],
      ans: 1,
      exp: 'Lisosom merupakan organel yang mengandung enzim pencernaan. Organel ini berfungsi menguraikan zat asing, menghancurkan bagian sel yang rusak, dan mendaur ulang komponen sel.',
    },
    {
      q: 'Sel tumbuhan memiliki organel yang mengandung klorofil dan berperan penting dalam proses fotosintesis. Organel tersebut memungkinkan tumbuhan mengubah energi cahaya menjadi energi kimia. Organel apakah yang dimaksud?',
      opts: ['Mitokondria', 'Vakuola', 'Kloroplas', 'Lisosom', 'Sentriol'],
      ans: 2,
      exp: 'Kloroplas merupakan organel yang terdapat pada sel tumbuhan dan mengandung pigmen klorofil. Organel ini menjadi tempat berlangsungnya fotosintesis untuk menghasilkan glukosa dengan memanfaatkan energi cahaya.',
    },
    {
      q: 'Pada sel tumbuhan terdapat ruang besar yang berisi cairan dan dibatasi oleh membran yang disebut tonoplas. Organel ini berfungsi menyimpan air, pigmen, cadangan makanan, serta membantu menjaga tekanan turgor sel. Organel apakah yang dimaksud?',
      opts: ['Vakuola', 'Ribosom', 'Nukleus', 'Peroksisom', 'Sentriol'],
      ans: 0,
      exp: 'Vakuola merupakan organel penyimpanan yang umumnya berukuran besar pada sel tumbuhan. Selain menyimpan berbagai zat, vakuola membantu mempertahankan tekanan turgor sehingga sel tumbuhan tetap tegak.',
    },
    {
      q: 'Suatu organel berfungsi menguraikan hidrogen peroksida (H₂O₂), yaitu zat yang dapat bersifat berbahaya bagi sel. Proses penguraian ini melibatkan enzim katalase. Organel apakah yang berperan dalam proses tersebut?',
      opts: ['Lisosom', 'Badan Golgi', 'Mitokondria', 'Peroksisom', 'Ribosom'],
      ans: 3,
      exp: 'Peroksisom merupakan organel yang mengandung enzim oksidatif, termasuk katalase. Enzim katalase membantu menguraikan hidrogen peroksida menjadi air dan oksigen sehingga mengurangi dampak berbahaya bagi sel.',
    },
    {
      q: 'Dalam proses pembelahan sel hewan, terdapat struktur yang berperan membantu pembentukan benang spindel untuk memisahkan kromosom menuju kutub yang berlawanan. Struktur tersebut adalah ...',
      opts: ['Vakuola', 'Sentriol', 'Nukleolus', 'Kloroplas', 'Badan Golgi'],
      ans: 1,
      exp: 'Sentriol merupakan struktur yang umumnya ditemukan pada sel hewan dan berperan dalam pengorganisasian mikrotubulus. Sentriol membantu pembentukan benang spindel yang berfungsi memisahkan kromosom selama pembelahan sel.',
    },
    {
      q: 'Jika membran sel mengalami kerusakan, proses pengaturan keluar masuknya zat antara bagian dalam sel dan lingkungan sekitarnya dapat terganggu. Dampak yang paling mungkin terjadi akibat kondisi tersebut adalah ...',
      opts: [
        'Sintesis protein meningkat secara otomatis.',
        'Fotosintesis berlangsung lebih cepat.',
        'Pengendalian transportasi zat menjadi tidak optimal.',
        'Produksi ATP berhenti karena DNA menghilang.',
        'Pembentukan ribosom berlangsung lebih cepat.',
      ],
      ans: 2,
      exp: 'Membran sel memiliki sifat selektif permeabel yang memungkinkan sel mengatur zat yang masuk dan keluar. Apabila membran mengalami kerusakan, keseimbangan kondisi internal sel dapat terganggu.',
    },
    {
      q: 'Di dalam inti sel terdapat struktur kecil yang berperan dalam pembentukan subunit ribosom. Struktur ini mengandung RNA ribosom (rRNA) dan protein. Struktur apakah yang dimaksud?',
      opts: ['Nukleolus', 'Sitoplasma', 'Membran inti', 'Mitokondria', 'Lisosom'],
      ans: 0,
      exp: 'Nukleolus merupakan bagian dari nukleus yang berfungsi sebagai tempat sintesis rRNA dan perakitan awal subunit ribosom. Subunit tersebut kemudian keluar dari inti sel untuk membentuk ribosom yang aktif.',
    },
    {
      q: 'Sel membutuhkan suatu sistem yang berfungsi mempertahankan bentuk sel, menjaga kestabilan struktur internal, serta membantu pergerakan organel di dalam sel. Sistem tersebut dikenal dengan nama ...',
      opts: ['Membran inti', 'Dinding sel', 'Nukleolus', 'Sitoplasma', 'Sitoskeleton'],
      ans: 4,
      exp: 'Sitoskeleton merupakan jaringan serat protein yang membentuk kerangka sel. Struktur ini berfungsi mempertahankan bentuk sel, membantu pergerakan organel, serta berperan dalam pergerakan dan pembelahan sel.',
    },
    {
      q: 'Apabila mitokondria mengalami kerusakan sehingga tidak dapat menjalankan fungsinya secara optimal, aktivitas sel yang paling mungkin mengalami gangguan adalah ...',
      opts: [
        'Penyimpanan informasi genetik di dalam DNA',
        'Pengaturan keluar masuknya zat melalui membran',
        'Pembentukan subunit ribosom di nukleolus',
        'Produksi energi dalam bentuk ATP melalui respirasi seluler',
        'Modifikasi dan pengemasan protein oleh badan Golgi',
      ],
      ans: 3,
      exp: 'Mitokondria berperan penting dalam respirasi seluler yang menghasilkan sebagian besar ATP. Jika mitokondria mengalami kerusakan, ketersediaan energi untuk menjalankan aktivitas sel dapat menurun.',
    },
  ];

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const SVG_OK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const SVG_BAD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  const style = document.createElement('style');
  style.textContent = `
    #fq-ov{position:fixed;inset:0;z-index:42;display:none;align-items:center;justify-content:center;padding:18px;
      background:rgba(8,10,30,.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);overflow-y:auto}
    #fq-ov.is-open{display:flex}
    .fq-card{width:min(680px,96vw);max-height:92dvh;overflow-y:auto;padding:24px 26px;border-radius:26px;
      background:var(--surface-glass-window,rgba(22,24,62,.9));border:1.5px solid rgba(255,168,240,.32);
      box-shadow:0 28px 70px rgba(4,5,24,.65),0 1px 0 rgba(255,255,255,.18) inset;color:var(--ink-primary,#faf8ff);
      transition:border-color .25s ease,box-shadow .25s ease}
    .fq-card.anim-enter{animation:fqEnter .26s cubic-bezier(.16,1,.3,1)}
    .fq-card.state-ok{border-color:rgba(94,234,212,.82);box-shadow:0 28px 70px rgba(4,5,24,.65),0 0 36px rgba(46,204,154,.28)}
    .fq-card.state-bad{border-color:rgba(255,107,122,.82);box-shadow:0 28px 70px rgba(4,5,24,.65),0 0 36px rgba(255,76,98,.26)}
    .fq-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;flex-wrap:wrap}
    .fq-meta{display:flex;align-items:center;gap:10px;font-family:var(--font-display,system-ui);font-size:13px;font-weight:700;letter-spacing:.06em;color:var(--accent-peach,#ffb37b)}
    .fq-score-pill{position:relative;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:var(--ink-primary,#faf8ff);font-size:12.5px;font-variant-numeric:tabular-nums}
    .fq-score-pill.bump{animation:fqScoreBump .38s cubic-bezier(.2,1.4,.4,1)}
    .fq-timer{display:inline-flex;align-items:center;gap:6px;padding:5px 15px;border-radius:999px;
      background:rgba(255,179,123,.2);border:1.5px solid rgba(255,179,123,.68);font-family:var(--font-display,system-ui);
      font-size:24px;font-weight:800;line-height:1.1;color:#ffd59e;font-variant-numeric:tabular-nums;
      box-shadow:0 0 18px rgba(255,160,96,.25)}
    .fq-timer.urgent{background:rgba(255,76,98,.3);border-color:#ff6b7a;color:#ffe6e8;box-shadow:0 0 22px rgba(255,76,98,.55);animation:fqPulse .6s ease-in-out infinite alternate}
    .fq-bar{height:7px;border-radius:99px;background:rgba(10,12,34,.7);border:1px solid rgba(255,255,255,.12);overflow:hidden;margin-bottom:16px}
    .fq-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff73f1,#ffb37b);transition:width .25s linear}
    .fq-q{font-size:17px;font-weight:600;line-height:1.55;margin:0 0 16px;color:var(--ink-primary,#faf8ff)}
    .fq-opts{display:flex;flex-direction:column;gap:9px}
    .fq-opt{display:flex;align-items:flex-start;gap:12px;width:100%;padding:12px 15px;border-radius:15px;text-align:left;cursor:pointer;
      background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.13);color:var(--ink-primary,#faf8ff);
      font:500 14.5px/1.45 var(--font-sans,system-ui);transition:border-color .16s,background .16s,transform .14s,opacity .2s}
    .fq-opt:hover:not(:disabled){border-color:rgba(255,168,240,.55);background:rgba(255,255,255,.11);transform:translateY(-1px)}
    .fq-opt:disabled{cursor:default}
    .fq-opt.dim{opacity:.48}
    .fq-opt .fq-let{flex-shrink:0;width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;
      font-family:var(--font-display,system-ui);font-weight:700;font-size:13px;background:rgba(255,255,255,.1);color:var(--accent-peach,#ffb37b);transition:background .2s,color .2s}
    .fq-opt.ok{background:rgba(46,204,154,.22);border-color:rgba(94,234,212,.85);box-shadow:0 0 22px rgba(46,204,154,.28)}
    .fq-opt.ok .fq-let{background:rgba(46,204,154,.4);color:#e4fff9}
    .fq-opt.ok.picked{animation:fqPopOk .42s cubic-bezier(.16,1.28,.3,1)}
    .fq-opt.bad{background:rgba(255,90,114,.24);border-color:rgba(255,107,122,.88);box-shadow:0 0 20px rgba(255,76,98,.26)}
    .fq-opt.bad .fq-let{background:rgba(255,90,114,.42);color:#ffecee}
    .fq-opt.bad.picked{animation:fqShake .42s cubic-bezier(.36,.07,.19,.97)}
    .fq-exp{margin-top:14px;padding:13px 15px;border-radius:15px;background:rgba(12,14,42,.72);border-left:3.5px solid var(--accent-orchid,#ff73f1);
      font-size:13.5px;line-height:1.58;color:var(--ink-secondary,#cdc6e6);display:none}
    .fq-exp.show{display:block;animation:fqSlideIn .28s cubic-bezier(.16,1,.3,1)}
    .fq-exp.ok{border-left-color:#5eead4;background:rgba(14,44,46,.52)}
    .fq-exp.bad{border-left-color:#ff6b7a;background:rgba(52,16,32,.52)}
    .fq-exp-head{display:flex;align-items:center;gap:8px;margin-bottom:5px;font-family:var(--font-display,system-ui);font-size:13px;font-weight:700;letter-spacing:.04em}
    .fq-exp.ok .fq-exp-head{color:#7ff7e4}
    .fq-exp.bad .fq-exp-head{color:#ff9aa5}
    .fq-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:16px;flex-wrap:wrap}
    @keyframes fqEnter{from{opacity:0;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}
    @keyframes fqPulse{from{transform:scale(1)}to{transform:scale(1.06)}}
    @keyframes fqPopOk{0%{transform:scale(1)}40%{transform:scale(1.028)}100%{transform:scale(1)}}
    @keyframes fqShake{0%,100%{transform:translateX(0)}18%{transform:translateX(-7px)}36%{transform:translateX(6px)}54%{transform:translateX(-4px)}72%{transform:translateX(3px)}}
    @keyframes fqSlideIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes fqScoreBump{0%{transform:scale(1)}45%{transform:scale(1.14)}100%{transform:scale(1)}}
    @media (prefers-reduced-motion:reduce){
      .fq-card.anim-enter,.fq-opt.ok.picked,.fq-opt.bad.picked,.fq-exp.show,.fq-score-pill.bump,.fq-timer.urgent{animation:none !important}
    }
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

    cardEl.className = 'fq-card anim-enter';
    cardEl.innerHTML = `
      <div class="fq-top">
        <div class="fq-meta">
          <span>SOAL ${idx + 1}/${QUESTIONS.length}</span>
          <span class="fq-score-pill" id="fq-sc">Skor ${scNow}/100</span>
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
      if (window.charCelebrate) window.charCelebrate();
    } else {
      if (window.CB_SFX) window.CB_SFX.wrong();
    }

    cardEl.classList.remove('anim-enter', 'state-ok', 'state-bad');
    cardEl.classList.add(ok ? 'state-ok' : 'state-bad');

    const optsEl = document.getElementById('fq-opts');
    if (optsEl) {
      optsEl.querySelectorAll('.fq-opt').forEach((btn) => {
        const bi = +btn.dataset.i;
        const letEl = btn.querySelector('.fq-let');
        btn.disabled = true;
        if (bi === item.ans) {
          btn.classList.add('ok');
          if (bi === choice) btn.classList.add('picked');
          if (letEl) letEl.innerHTML = SVG_OK;
        } else if (bi === choice) {
          btn.classList.add('bad', 'picked');
          if (letEl) letEl.innerHTML = SVG_BAD;
        } else {
          btn.classList.add('dim');
        }
      });
    }

    const expEl = document.getElementById('fq-exp');
    if (expEl) {
      const headTxt = ok
        ? `${SVG_OK}<span>Benar</span>`
        : (choice < 0
            ? `${SVG_BAD}<span>Waktu habis · Jawaban: ${LETTERS[item.ans]}</span>`
            : `${SVG_BAD}<span>Salah · Jawaban: ${LETTERS[item.ans]}</span>`);
      expEl.className = 'fq-exp show ' + (ok ? 'ok' : 'bad');
      expEl.innerHTML = `<div class="fq-exp-head">${headTxt}</div><div>${item.exp}</div>`;
    }

    const scorePill = document.getElementById('fq-sc');
    if (scorePill) {
      scorePill.textContent = `Skor ${calcScore()}/100`;
      if (ok) {
        scorePill.classList.remove('bump');
        void scorePill.offsetWidth;
        scorePill.classList.add('bump');
      }
    }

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
    cardEl.className = 'fq-card anim-enter state-ok';
    cardEl.innerHTML = `
      <div class="fq-top">
        <div class="fq-meta"><span>KUIS AKHIR SELESAI</span></div>
        <span class="fq-timer" style="background:rgba(94,234,212,.18);border-color:rgba(94,234,212,.6);color:#c2fff4">${finalScore}/100</span>
      </div>
      <p class="fq-q" style="margin-bottom:10px">Benar ${correctCount} dari ${QUESTIONS.length} soal.</p>
      ${sumHtml}
      <div class="fq-foot" style="justify-content:space-between;margin-top:18px">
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
