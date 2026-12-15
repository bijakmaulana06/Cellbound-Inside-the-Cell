// CELLBOUND · Profil Pengembang (persis gaya Pilih Penjelajah + Potret Bersih di Ruang 3D)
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

    // 1. Render panel kiri memakai struktur & kelas yang 100% sama dengan Pilih Penjelajah
    const gridHtml = devs
      .map((d, i) => {
        const ini = esc(initials(d.name));
        const photoHtml = d.photo
          ? `<img src="${esc(d.photo)}" alt="${esc(d.name)}" onerror="this.remove();this.parentNode.textContent='${ini}'">`
          : ini;
        return (
          `<button type="button" class="char-item${i === 0 ? ' sel' : ''}" data-idx="${i}">` +
          `<div class="char-ico" style="font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--accent-cyan)">${photoHtml}</div>` +
          `<div class="char-name">${esc(d.name)}</div>` +
          `<span class="char-badge${d.amber ? ' mmd' : ''}">${esc(d.badge || 'TIM')}</span>` +
          `</button>`
        );
      })
      .join('');

    const ICO_BACK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></svg>`;
    const ICO_CHAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`;

    opts.cardFn(
      `<div class="card-head"><h2>Profil Pengembang</h2><span class="cb-badge cb-num" id="dev-count">01 / ${String(devs.length).padStart(2, '0')}</span></div>` +
        `<p style="margin-top:0">Pilih anggota tim untuk melihat profil dan perannya dalam membangun dunia sel 3D.</p>` +
        `<div class="char-grid" id="dev-grid">${gridHtml}</div>` +
        `<div class="dev-detail-box" id="dev-detail">` +
        `<div class="dev-detail-head"><strong class="dev-detail-name" id="dev-d-name"></strong></div>` +
        `<span class="dev-detail-role" id="dev-d-role"></span>` +
        `<p class="dev-detail-info" id="dev-d-info"></p>` +
        `<div class="dev-detail-links" id="dev-d-links"></div>` +
        `</div>` +
        `<div class="cb-card-foot">` +
        `<a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BACK}<span>Layar Utama</span></a>` +
        `<button class="cb-nav-btn" id="dev-to-char" type="button">${ICO_CHAR}<span>Pilih Penjelajah</span></button>` +
        `</div>`,
      'charsel'
    );

    // 2. Siapkan 1 Bingkai Foto Potret bersih di ruang 3D kanan
    stageEl.innerHTML = `
      <div class="dev-portrait-card" id="dev-p-card">
        <img id="dev-p-img" src="" alt="Foto Pengembang">
        <div class="dev-portrait-fallback" id="dev-p-fb">
          <div class="dev-portrait-initials" id="dev-p-ini">CB</div>
          <span>Belum ada foto</span>
        </div>
        <div class="dev-portrait-caption">
          <strong id="dev-p-name"></strong>
          <span id="dev-p-role"></span>
        </div>
      </div>
    `;

    const pCard = document.getElementById('dev-p-card');
    const pImg = document.getElementById('dev-p-img');
    const pFb = document.getElementById('dev-p-fb');
    const detailBox = document.getElementById('dev-detail');

    pImg.addEventListener('error', () => {
      pImg.style.display = 'none';
      pFb.classList.add('is-shown');
    });
    pImg.addEventListener('load', () => {
      pImg.style.display = 'block';
      pFb.classList.remove('is-shown');
    });

    if (!reduce && pCard) {
      pCard.addEventListener('pointermove', (e) => {
        const r = pCard.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 5;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * -5;
        pCard.style.transform = `perspective(900px) rotateY(${dx.toFixed(2)}deg) rotateX(${dy.toFixed(2)}deg)`;
      });
      pCard.addEventListener('pointerleave', () => {
        pCard.style.transform = '';
      });
    }

    let currentIdx = -1;
    const buttons = [...document.querySelectorAll('#dev-grid .char-item')];

    function select(idx, immediate = false) {
      const next = ((idx % devs.length) + devs.length) % devs.length;
      if (next === currentIdx && !immediate) return;
      const dir = currentIdx < 0 ? 0 : next > currentIdx ? 1 : -1;
      currentIdx = next;
      const d = devs[currentIdx];

      buttons.forEach((b, i) => {
        const on = i === currentIdx;
        b.classList.toggle('sel', on);
        if (on) b.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      });

      const cnt = document.getElementById('dev-count');
      if (cnt) cnt.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(devs.length).padStart(2, '0')}`;

      document.getElementById('dev-d-name').textContent = d.name;
      const rEl = document.getElementById('dev-d-role');
      rEl.textContent = d.role;
      rEl.className = 'dev-detail-role' + (d.amber ? ' amber' : '');
      document.getElementById('dev-d-info').textContent = d.info || '';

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

      pCard.classList.toggle('amber', !!d.amber);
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
      document.getElementById('dev-p-name').textContent = d.name;
      document.getElementById('dev-p-role').textContent = d.role;

      if (!immediate && !reduce && typeof pCard.animate === 'function') {
        pCard.animate(
          [
            { opacity: 0.35, transform: `translateX(${dir * 18}px) scale(0.96)` },
            { opacity: 1, transform: 'translateX(0px) scale(1)' }
          ],
          { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', composite: 'replace' }
        );
        detailBox.animate(
          [
            { opacity: 0.45, transform: 'translateY(5px)' },
            { opacity: 1, transform: 'translateY(0px)' }
          ],
          { duration: 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', composite: 'replace' }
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
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        select(currentIdx + 1);
      } else if (e.key === 'ArrowLeft') {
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

    // Muat foto pengembang terbaru yang diatur dari /devadmin
    fetch('/api/dev-photos', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.photos) return;
        let changed = false;
        devs.forEach((d, i) => {
          const url = data.photos[d.id] || '';
          if (url !== (d.photo || '')) {
            d.photo = url;
            changed = true;
            const btn = buttons[i];
            const ico = btn && btn.querySelector('.char-ico');
            if (ico) {
              const ini = esc(initials(d.name));
              ico.innerHTML = url
                ? `<img src="${esc(url)}" alt="${esc(d.name)}" onerror="this.remove();this.parentNode.textContent='${ini}'">`
                : ini;
            }
          }
        });
        if (changed && currentIdx >= 0) {
          const cur = devs[currentIdx];
          if (cur && cur.photo) {
            pImg.style.display = 'block';
            pFb.classList.remove('is-shown');
            pImg.src = cur.photo;
          } else {
            pImg.removeAttribute('src');
            pImg.style.display = 'none';
            pFb.classList.add('is-shown');
          }
        }
      })
      .catch(() => {});
  };
})();
