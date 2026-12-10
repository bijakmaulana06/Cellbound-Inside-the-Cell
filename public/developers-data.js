/**
 * CELLBOUND · Data Profil Pengembang
 * ------------------------------------------------------------
 * Cara mengisi foto & informasi pengembang:
 * 1. Taruh file foto (.jpg / .png / .webp) di folder `public/developers/`.
 * 2. Ubah `photo` menjadi `'developers/nama-file.jpg'`.
 * 3. Ubah `name`, `badge`, `role`, `info`, dan `links` sesuai anggota tim.
 */
window.CELLBOUND_DEVELOPERS = [
  {
    id: 'dev-1',
    name: 'Bijak Maulana',
    badge: '3D · ENGINE',
    role: 'Lead Game & 3D Systems Engineer',
    photo: 'developers/dev-1.svg',
    amber: false,
    info: 'Merancang dunia sel 3D Three.js, sistem karakter Cellcy & Nucleo, serta sinkronisasi multiplayer kelas secara real-time.',
    links: [
      { label: 'GitHub', url: 'https://github.com' }
    ],
    cam: [-4.5, 6.2, 19.5, 1.5, 2.8, 2.0]
  },
  {
    id: 'dev-2',
    name: 'Pengembang 02',
    badge: '3D · ARTIST',
    role: '3D Character & Environment Artist',
    photo: 'developers/dev-2.svg',
    amber: true,
    info: 'Menata model 3D karakter pemandu, bentuk visual 13 organel sel, pencahayaan bioluminesen, serta optimasi aset Draco.',
    links: [],
    cam: [-14.0, 6.8, 3.5, -7.0, 2.2, -7.5]
  },
  {
    id: 'dev-3',
    name: 'Pengembang 03',
    badge: 'MATERI BIO',
    role: 'Kurator Materi Biologi Sel',
    photo: 'developers/dev-3.svg',
    amber: false,
    info: 'Menyusun penjelasan ilmiah 13 organel, alur sintesis protein Zona 2, dan bank soal kuis balapan untuk siswa SMA.',
    links: [],
    cam: [6.5, 6.5, 16.5, 12.5, 2.2, 6.0]
  },
  {
    id: 'dev-4',
    name: 'Pengembang 04',
    badge: 'UI · DESAIN',
    role: 'Game UI & Interaction Designer',
    photo: 'developers/dev-4.svg',
    amber: true,
    info: 'Merancang pengalaman antarmuka permainan, hangar pemilih karakter, HUD eksplorasi, serta kontrol layar sentuh.',
    links: [],
    cam: [-12.0, 6.8, 16.0, -4.0, 2.4, 4.0]
  }
];
