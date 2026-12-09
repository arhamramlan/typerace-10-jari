export const WORD_LISTS = {
  id: [
    'belajar', 'mengetik', 'cepat', 'dengan', 'sepuluh', 'jari', 'adalah', 'keterampilan',
    'penting', 'di', 'era', 'digital', 'fokus', 'pada', 'akurasi', 'terlebih', 'dahulu',
    'sebelum', 'meningkatkan', 'kecepatan', 'posisi', 'tangan', 'harus', 'selalu', 'kembali',
    'ke', 'baris', 'utama', 'jangan', 'melihat', 'papan', 'ketik', 'saat', 'sedang',
    'berlatih', 'konsistensi', 'setiap', 'hari', 'akan', 'membuat', 'otot', 'jari',
    'terbiasa', 'menekan', 'tombol', 'yang', 'tepat', 'tanpa', 'ragu', 'komputer',
    'jaringan', 'data', 'program', 'aplikasi', 'kode', 'layar', 'sistem', 'waktu',
    'kerja', 'sama', 'tim', 'sukses', 'kreatif', 'inovasi', 'teknologi', 'masa', 'depan',
    'cerdas', 'mandiri', 'semangat', 'juara', 'lintasan', 'balap', 'menang', 'rekor'
  ],
  en: [
    'typing', 'quickly', 'with', 'all', 'ten', 'fingers', 'is', 'an', 'essential', 'skill',
    'in', 'the', 'modern', 'digital', 'world', 'focus', 'on', 'accuracy', 'first',
    'before', 'pushing', 'your', 'raw', 'speed', 'keep', 'your', 'hands', 'resting',
    'lightly', 'over', 'the', 'home', 'row', 'keys', 'avoid', 'looking', 'down', 'at',
    'the', 'keyboard', 'while', 'practicing', 'daily', 'consistency', 'builds', 'strong',
    'muscle', 'memory', 'across', 'every', 'finger', 'software', 'network', 'system',
    'cloud', 'server', 'browser', 'screen', 'future', 'design', 'build', 'create',
    'simple', 'clean', 'logic', 'smooth', 'racing', 'track', 'victory', 'record'
  ]
};

// Generator angka acak deterministik (PRNG) agar semua perangkat mendapat urutan kata yang sama
function createSeededRandom(seed) {
  let state = 0;
  const seedStr = String(seed);
  for (let i = 0; i < seedStr.length; i++) {
    state = (state * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return function () {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Menghasilkan daftar kata dalam jumlah tertentu berdasarkan seed ruang
export function generateSeededWords(language = 'id', seed = 'default', count = 120) {
  const bank = WORD_LISTS[language] || WORD_LISTS.id;
  const rand = createSeededRandom(seed);
  const result = [];

  for (let i = 0; i < count; i++) {
    const index = Math.floor(rand() * bank.length);
    result.push(bank[index]);
  }
  return result;
}
