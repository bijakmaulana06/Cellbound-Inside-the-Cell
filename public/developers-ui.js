// CELLBOUND · Profil Pengembang (50/50 Split Editorial: Kiri Roster Blur-Faded, Kanan Full-Bleed Foto + Bio Fade-Up)
(() => {
  const esc = (s) =>
    String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function initials(name) {
    return String(name || 'CB')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
  }

  let cleanupKey = null;

  window.hideDevPortraitStage = function hideDevPortraitStage() {
    if (cleanupKey) {
      document.removeEventListener('keydown', cleanupKey);
      cleanupKey = null;
    }
    document.body.classList.remove('dev-mode');
    const st = document.getElementById('dev-portrait-stage');
    if (st) {
      st.classList.remove('is-open');
      st.setAttribute('aria-hidden', 'true');
    }
  };

  window.renderDevMenu = function renderDevMenu(opts = {}) {
    const devs = Array.isArray(window.CELLBOUND_DEVELOPERS) ? window.CELLBOUND_DEVELOPERS : [];
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageEl = opts.portraitStageEl || document.getElementById('dev-portrait-stage');
    if (!opts.cardFn || !stageEl || !devs.length) return;

    document.body.classList.add('dev-mode');
    stageEl.setAttribute('aria-hidden', 'false');

    if (cleanupKey) {
      document.removeEventListener('keydown', cleanupKey);
      cleanupKey = null;
    }

    const ICO_BACK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></svg>`;
    const ICO_CHAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`;

    const tileHtml = (d, i) => {
      const hasP = !!d.photo;
      const bgStyle = hasP ? `style="background-image:url('${esc(d.photo)}')"` : '';
      return (
        `<button type="button" class="dev-tile${i === 0 ? ' sel' : ''}${hasP ? ' has-photo' : ''}" data-idx="${i}">` +
        `<span class="dev-tile-bg" ${bgStyle}></span>` +
        `<div class="dev-tile-top">` +
        `<span class="dev-tile-num">${String(i + 1).padStart(2, '0')}</span>` +
        `<span class="dev-tile-badge${d.amber ? ' amber' : ''}">${esc(d.badge || 'TIM')}</span>` +
        `</div>` +
        `<div class="dev-tile-name">${esc(d.name)}</div>` +
        `<div class="dev-tile-role">${esc(d.role)}</div>` +
        `</button>`
      );
    };

    opts.cardFn(
      `<div class="card-head"><h2>Profil Pengembang</h2><span class="cb-badge cb-num" id="dev-count">01 / ${String(devs.length).padStart(2, '0')}</span></div>` +
        `<p class="dev-roster-sub">Pilih anggota tim untuk melihat foto dan biografi lengkapnya.</p>` +
        `<div class="dev-roster-grid" id="dev-grid">${devs.map(tileHtml).join('')}</div>` +
        `<div class="dev-roster-foot">` +
        `<a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BACK}<span>Layar Utama</span></a>` +
        `<button class="cb-nav-btn" id="dev-to-char" type="button">${ICO_CHAR}<span>Pilih Penjelajah</span></button>` +
        `</div>`,
      'charsel dev-roster-panel'
    );

    // Kanan: full-bleed setengah halaman tanpa card, foto di atas + informasi biografi fade-up di bawah
    stageEl.innerHTML = `
      <div class="dev-hero" id="dev-hero">
        <img class="dev-hero-img" id="dev-p-img" alt="Foto Pengembang">
        <div class="dev-hero-fallback" id="dev-p-fb">
          <div class="dev-hero-ini" id="dev-p-ini">CB</div>
          <span>Belum ada foto</span>
        </div>
        <div class="dev-hero-info" id="dev-hero-info">
          <span class="dev-hero-badge" id="dev-p-badge"></span>
          <h2 class="dev-hero-name" id="dev-p-name"></h2>
          <div class="dev-hero-role" id="dev-p-role"></div>
          <p class="dev-hero-bio" id="dev-p-bio"></p>
          <div class="dev-detail-links" id="dev-d-links"></div>
        </div>
      </div>
    `;

    const pImg = document.getElementById('dev-p-img');
    const pFb = document.getElementById('dev-p-fb');
    const heroInfo = document.getElementById('dev-hero-info');

    pImg.addEventListener('error', () => {
      pImg.style.display = 'none';
      pFb.classList.add('is-shown');
    });
    pImg.addEventListener('load', () => {
      pImg.style.display = 'block';
      pFb.classList.remove('is-shown');
    });

    let currentIdx = -1;
    const buttons = [...document.querySelectorAll('#dev-grid .dev-tile')];

    function syncTile(i) {
      const d = devs[i];
      const btn = buttons[i];
      if (!btn || !d) return;
      btn.classList.toggle('has-photo', !!d.photo);
      const bg = btn.querySelector('.dev-tile-bg');
      if (bg) bg.style.backgroundImage = d.photo ? `url('${d.photo}')` : '';
      const nm = btn.querySelector('.dev-tile-name');
      if (nm) nm.textContent = d.name;
      const rl = btn.querySelector('.dev-tile-role');
      if (rl) rl.textContent = d.role;
      const bd = btn.querySelector('.dev-tile-badge');
      if (bd) bd.textContent = d.badge || 'TIM';
    }

    function select(idx, immediate = false) {
      const next = ((idx % devs.length) + devs.length) % devs.length;
      if (next === currentIdx && !immediate) return;
      currentIdx = next;
      const d = devs[currentIdx];

      buttons.forEach((b, i) => {
        const on = i === currentIdx;
        b.classList.toggle('sel', on);
        if (on) b.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      });

      const cnt = document.getElementById('dev-count');
      if (cnt) cnt.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(devs.length).padStart(2, '0')}`;

      document.getElementById('dev-p-ini').textContent = initials(d.name);
      if (d.photo) {
        pImg.style.display = 'block';
        pFb.classList.remove('is-shown');
        pImg.src = d.photo;
      } else {
        pImg.removeAttribute('src');
        pImg.style.display = 'none';
        pFb.classList.add('is-shown');
      }
      pImg.alt = 'Foto ' + d.name;

      const bEl = document.getElementById('dev-p-badge');
      bEl.textContent = d.badge || 'TIM';
      bEl.className = 'dev-hero-badge' + (d.amber ? ' amber' : '');
      document.getElementById('dev-p-name').textContent = d.name;
      document.getElementById('dev-p-role').textContent = d.role;

      const bioEl = document.getElementById('dev-p-bio');
      if (d.info && d.info.trim()) {
        bioEl.textContent = d.info.trim();
        bioEl.className = 'dev-hero-bio';
      } else {
        bioEl.textContent = 'Biografi belum diisi.';
        bioEl.className = 'dev-hero-bio empty';
      }

      const linksWrap = document.getElementById('dev-d-links');
      linksWrap.innerHTML = '';
      if (Array.isArray(d.links) && d.links.length) {
        linksWrap.style.display = 'flex';
        d.links.forEach((lk) => {
          const a = document.createElement('a');
          a.className = 'dev-link-pill';
          a.href = lk.url;
          a.textContent = lk.label;
          if (/^https?:\/\//.test(lk.url)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          linksWrap.appendChild(a);
        });
      } else {
        linksWrap.style.display = 'none';
      }

      if (!immediate && !reduce && typeof heroInfo.animate === 'function') {
        heroInfo.animate(
          [
            { opacity: 0.4, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
        );
      }

      if (typeof opts.onSelectCam === 'function' && Array.isArray(d.cam)) {
        opts.onSelectCam(d.cam);
      }
    }

    buttons.forEach((btn) => {
      btn.onclick = () => select(parseInt(btn.dataset.idx, 10));
    });

    const backBtn = document.getElementById('dev-to-char');
    if (backBtn && typeof opts.onBackToChar === 'function') {
      backBtn.onclick = opts.onBackToChar;
    }

    cleanupKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (typeof opts.onBackHome === 'function') opts.onBackHome();
        else if (window.cbNavigate) window.cbNavigate('/', 'Kembali ke Layar Utama…');
        else location.href = '/';
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        select(currentIdx + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        select(currentIdx - 1);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < devs.length) select(idx);
      }
    };
    document.addEventListener('keydown', cleanupKey);

    select(0, true);
    requestAnimationFrame(() => {
      stageEl.classList.add('is-open');
    });

    // Muat foto & data profil (nama, peran, biografi) terbaru dari /devadmin
    fetch('/api/dev-profiles', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const photos = data.photos || {};
        const profiles = data.profiles || {};
        devs.forEach((d, i) => {
          if (photos[d.id] !== undefined) d.photo = photos[d.id] || '';
          const ov = profiles[d.id];
          if (ov && typeof ov === 'object') {
            if (ov.name) d.name = ov.name;
            if (ov.role) d.role = ov.role;
            if (ov.badge) d.badge = ov.badge;
            if (typeof ov.info === 'string') d.info = ov.info;
          }
          syncTile(i);
        });
        if (currentIdx >= 0) select(currentIdx, true);
      })
      .catch(() => {});
  };
})();
