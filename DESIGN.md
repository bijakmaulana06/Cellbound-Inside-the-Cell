---
name: CELLBOUND · Bio-Expedition Game UI
description: Antarmuka game edukasi 3D sub-mikron berlatar sel hidup dengan layar awal 3D penuh, hangar karakter interaktif, HUD bio-scanner, dan ruang kendali guru.
colors:
  bg-abyss: "#041119"
  surface-1: "#091e2c"
  surface-2: "#0f2b3d"
  surface-3: "#163a50"
  border-subtle: "#1c445c"
  border-strong: "#2e6a8a"
  ink-primary: "#f0f7fa"
  ink-secondary: "#9ec2d4"
  ink-muted: "#7aa3b8"
  accent-cyan: "#3ce8c6"
  accent-cyan-hover: "#5ff0d3"
  accent-cyan-ink: "#03201a"
  accent-amber: "#f4b740"
  accent-amber-hover: "#ffc85c"
  accent-amber-ink: "#231700"
  state-ok: "#6ce88b"
  state-danger: "#ff6b6b"
  state-danger-bg: "#2c1216"
  state-danger-border: "#8f343d"
typography:
  display:
    fontFamily: "'Chakra Petch', system-ui, -apple-system, sans-serif"
    fontSize: "4rem"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "0.04em"
  heading:
    fontFamily: "'Chakra Petch', system-ui, -apple-system, sans-serif"
    fontSize: "1.4375rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.02em"
  body:
    fontFamily: "'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  ui-label:
    fontFamily: "'Chakra Petch', system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
spacing:
  sm: "8px"
  md: "14px"
  lg: "20px"
components:
  button-primary:
    backgroundColor: "{colors.accent-cyan}"
    textColor: "{colors.accent-cyan-ink}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.accent-cyan-hover}"
  button-amber:
    backgroundColor: "{colors.accent-amber}"
    textColor: "{colors.accent-amber-ink}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-ghost:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
---

## Overview

CELLBOUND menggunakan bahasa visual **Sub-Micron Bio-Expedition Game UI**: antarmuka gelap berlatar ruang intraseluler (`#041119`) yang menempatkan adegan 3D Three.js sebagai panggung utama di seluruh viewport, sementara menu, HUD bio-scanner, hangar pemilihan karakter, dan ruang kendali guru hadir sebagai panel slate yang tajam, terbaca jelas, dan responsif.

## Colors

- **Ground & Curtain (`#041119`)**: Latar dasar seluruh halaman dan tirai transisi antar-rute.
- **Surfaces (`#091e2c`, `#0f2b3d`, `#163a50`)**: Hierarki panel HUD, blok callout, dan baris interaktif dengan batas struktural `1px` (`#1c445c` / `#2e6a8a`).
- **Ink (`#f0f7fa`, `#9ec2d4`, `#7aa3b8`)**: Kontras teks utama dan sekunder yang memenuhi standar WCAG AA (`>= 4.5:1`).
- **Accents (`#3ce8c6`, `#f4b740`)**: Cyan bioluminesen untuk aksi utama dan progres organel yang ditemukan; amber untuk fokus misi, kode zona, dan penekanan tantangan.
- **Semantic States (`#6ce88b`, `#ff6b6b`)**: Status koneksi, jawaban benar, serta peringatan bahaya pada mode *Floor is Lava*.

## Typography

- **`Chakra Petch`** dipakai untuk judul game (`CELLBOUND`), item menu utama, tajuk HUD, lencana, timer, skor, dan kode kelas (dengan `font-variant-numeric: tabular-nums`).
- **`Figtree`** dipakai untuk deskripsi organel, instruksi Zona 2/3, input formulir, dan tabel pemantauan guru dengan ukuran isi minimal `14.5px–15px` dan teks UI fungsional minimal `12px`.

## Layout

- **Layar Awal (`/`)**: Kanvas 3D penuh di belakang menu kiri (`max-width: 460px`), bar atas untuk status & tautan Guru/Spectator, serta legenda kontrol di bagian bawah. Pada layar sempit (`<= 860px`), panggung 3D berada di atas dan menu tersusun rapi di bawahnya.
- **Hangar Karakter (`/play`)**: Panel pemilihan karakter menempel di sisi kiri (`.ov.hangar`) tanpa mengaburkan pratinjau karakter 3D di kanan.
- **Profil Pengembang (`/pengembang`)**: Memakai wadah Hangar kiri yang identik dengan `Pilih Penjelajah` (`.ov.hangar > .card.charsel`, grid `.char-item` + kotak nama & informasi di dalamnya) di atas dunia sel 3D Zona 1 asli, sementara ruang 3D di kanan menampilkan satu bingkai foto potret `3:4` bersih dari pengembang terpilih.
- **Ruang Kendali Guru (`/guru`)**: Tata letak *Operate* 2-kolom dengan kartu sesi kelas di atas dan tabel peringkat + analisis soal di bawah.

## Elevation & Depth

- Kedalaman memakai bayangan netral (`0 16px 40px rgba(0, 0, 0, 0.55)`) dan `backdrop-filter: blur(10px–12px)` pada HUD di atas kanvas 3D.
- Tidak menggunakan `box-shadow` berwarna tanpa offset (`dark-glow`) maupun teks gradien.

## Shapes

- Sudut terstruktur konsisten: `8px` untuk kontrol kecil/badge/keycap, `12px` untuk tombol/input/callout/HUD, dan `16px` untuk panel utama.
- Kotak info (`.fact`, `.char-dir`, `#cur`) menggunakan border penuh `1px` dan ikon SVG, bukan garis tepi kiri (`border-left`).

## Components

- Komponen bersama didefinisikan di `public/ui-theme.css` (`.cb-panel`, `.cb-btn`, `.cb-callout`, `.cb-kbd`, `.cb-badge`, `.cb-input`) dan dikendalikan transisinya oleh `public/ui-transition.js` (`cbNavigate`, `cbTransitionSwap`, `#cb-curtain`, `@view-transition`).

## Do's and Don'ts

- **Do**: Gunakan `cubic-bezier(0.23, 1, 0.32, 1)` untuk kemunculan panel dan transisi tirai yang cepat serta mulus; hormati `prefers-reduced-motion`.
- **Don't**: Jangan menaruh label *eyebrow/kicker* kecil di atas `<h1>`/`<h2>`, jangan memakai kurva pantul (*bounce/elastic*), dan jangan menurunkan teks UI di bawah `12px`.
