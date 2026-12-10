# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Siswa SMA Indonesia**: belajar biologi sel secara mandiri maupun bersama-sama di kelas melalui browser desktop atau ponsel.
- **Guru Biologi**: memandu sesi kuis balapan real-time, memantau progres penemuan 13 organel siswa, dan mengawasi pergerakan kelas lewat Mode Spectator 3D.

## Product Purpose

CELLBOUND: Inside The Cell adalah game edukasi 3D interaktif yang membawa pemain menyusut ke dalam sel hewan eukariotik untuk mengenali 13 organel sel, mensimulasikan jalur sintesis protein, dan mengikuti kuis kolaboratif waktu nyata.

## Positioning

Eksplorasi mikroskopis 3D langsung di browser tanpa instalasi, ditemani pemandu karakter 3D ber-rig penuh (Cellcy, Nucleo, serta dukungan model MMD `.pmx`/`.pmd`) dengan sinkronisasi kelas melalui WebSocket/Cloudflare Durable Objects.

## Operating Context

- **Layar Awal (`/`)**: Title screen 3D dengan Cellcy interaktif, akses cepat ke 3 zona permainan, dan form gabung kelas via kode.
- **Arena 3D (`/play`, `/zona3`, `/spectator`)**: Dunia sel 3D (Three.js) untuk eksplorasi Zona 1, simulasi makro Zona 2 (The Protein Factory), mode bertahan hidup Zona 3 (Floor is Lava), dan Mode Spectator 3D.
- **Ruang Kendali Guru (`/guru`)**: Dashboard WebSocket untuk membuat kode kelas, memulai/menghentikan kuis balapan, melihat peringkat siswa, dan menganalisis ketepatan soal.

## Capabilities and Constraints

- Pertahankan seluruh rute halaman (`/` -> `home.html`, `/play`, `/zona3`, `/spectator` -> `index.html`, `/guru` -> `teacher.html`), API katalog karakter (`/api/characters`), dan protokol pesan WebSocket `/ws`.
- Pertahankan dukungan penuh kontrol keyboard (WASD/panah, E untuk interaksi, 1–4 untuk emote), mouse/sentuh, virtual joystick (`joystick.js`), dan pemilihan karakter bawaan maupun MMD.
- Jaga kompatibilitas aset relatif (`public/`) untuk Node.js (`server.js`) dan Cloudflare Workers (`src/worker.js`).

## Brand Commitments

- **Nama Game**: CELLBOUND · Inside The Cell
- **Karakter Pemandu**: Cellcy (dengan karakter tambahan Nucleo & cellcy-human serta katalog MMD)
- **Bahasa Antarmuka**: Bahasa Indonesia yang ringkas, jelas, dan komunikatif bagi siswa SMA dan guru.

## Evidence on Hand

- `public/home.html`, `public/home3d.js`, `public/cellcy-rig.js`
- `public/index.html`, `public/char.js`, `public/mp.js`, `public/zona2.js`, `public/zona3.js`, `public/joystick.js`, `public/route.js`
- `public/teacher.html`
- `server.js`, `src/worker.js`, `src/game-server.js`, `src/constants.js`

## Product Principles

1. **Game-First Experience**: Layar awal dan antarmuka dalam game terasa seperti game 3D autentik, bukan kartu pemasaran SaaS.
2. **Continuous Spatial Flow**: Perpindahan antar halaman, menu, hangar karakter, dan zona terasa mulus dan responsif tanpa potongan visual yang menghentak.
3. **Legibility Over Spectacle**: Teks biologi, soal kuis, dan indikator kontrol selalu terbaca jelas dengan kontras tinggi di atas adegan 3D.
4. **Classroom Ready**: Guru dan siswa dapat terhubung dalam hitungan detik di desktop maupun layar sentuh.
