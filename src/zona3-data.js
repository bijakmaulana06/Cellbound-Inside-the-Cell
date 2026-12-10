// Data Zona 3: Floor is Lava (memakai koordinat & organel dunia 3D Zona 1)

export const LAVA_ORGANELLES = {
  membran: { name: 'Membran Sel', range: 6.8, pts: [[-24.3, -6.7]] },
  sitoplasma: { name: 'Sitoplasma', range: 5.5, pts: [[-11, 6]] },
  nukleus: { name: 'Nukleus', range: 9.8, pts: [[7, -2]] },
  ribosom: { name: 'Ribosom', range: 4.5, pts: [[-4, 2]] },
  rer: { name: 'RE Kasar', range: 5.6, pts: [[-2, -7]] },
  rehalus: { name: 'RE Halus', range: 5.2, pts: [[-10, -1]] },
  golgi: { name: 'Badan Golgi', range: 5.0, pts: [[-12, -10]] },
  vesikel: { name: 'Vesikel', range: 4.0, pts: [[-7, -8.5], [-17, -10]] },
  mitokondria: {
    name: 'Mitokondria',
    range: 4.8,
    pts: [[14, 8], [18, -6], [-4, 13], [10, -12], [-17, 10]],
  },
  lisosom: {
    name: 'Lisosom',
    range: 4.4,
    pts: [[20, 2], [22, -3], [12, 14], [17, -11]],
  },
  peroksisom: {
    name: 'Peroksisom',
    range: 4.2,
    pts: [[-16, -3], [4, 10], [-5, 9], [1, -14]],
  },
  sentriol: { name: 'Sentriol', range: 4.2, pts: [[1, 6.5]] },
};

export const LAVA_PROMPTS = [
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
    prompt: 'Organel rusak dan bakteri menumpuk! Lari ke pusat <b>pencernaan intrasel</b>!',
    fact: 'Lisosom berisi enzim hidrolitik untuk mencerna sampah sel dan autofagi.',
  },
  {
    id: 'nukleus',
    prompt: 'Butuh cetak biru DNA! Lari ke <b>pusat kendali sel</b>!',
    fact: 'Nukleus menyimpan DNA dan mengatur seluruh aktivitas sel.',
  },
  {
    id: 'ribosom',
    prompt: 'mRNA baru tiba! Lari ke struktur kecil <b>perakit protein (translasi)</b>!',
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
