// Ikon ilustrasi per mata pelajaran (dipakai di kartu ujian siswa & dashboard).
// Dicocokkan dari nama mapel (tanpa angka tingkat), urutan aturan = prioritas.
import {
  FaQuran,
  FaMosque,
  FaPrayingHands,
  FaHandsHelping,
  FaLanguage,
  FaNetworkWired,
  FaDatabase,
  FaServer,
  FaReact,
  FaJs,
  FaHtml5,
  FaNodeJs,
  FaMobileAlt,
  FaLandmark,
  FaPalette,
  FaFutbol,
  FaCalculator,
  FaStore,
  FaFlask,
  FaMicrophone,
  FaBalanceScale,
  FaUserFriends,
  FaLaptopCode,
  FaProjectDiagram,
  FaBrain,
  FaBookOpen,
  FaPenNib,
} from "react-icons/fa";

const ATURAN = [
  [/qur.?an|ulumul|tajwid|tahfi/i, FaQuran],
  [/hadits|hadis/i, FaBookOpen],
  [/fiqih|fikih|agama islam|kajian/i, FaMosque],
  [/aqidah|akidah/i, FaPrayingHands],
  [/adab|akhlak/i, FaHandsHelping],
  [/javascript|\bjs\b/i, FaJs],
  [/html|css/i, FaHtml5],
  [/frontend/i, FaReact],
  [/backend|full ?stack/i, FaNodeJs],
  [/mobile|android/i, FaMobileAlt],
  [/database|basis data/i, FaDatabase],
  [/server/i, FaServer],
  [/network|jaringan|tkj/i, FaNetworkWired],
  [/rpl|program|informatika|koding|coding/i, FaLaptopCode],
  [/matematika|penalaran/i, FaCalculator],
  [/inggris|english/i, FaLanguage],
  [/bahasa indonesia|literasi/i, FaPenNib],
  [/public speaking/i, FaMicrophone],
  [/pancasila|kewarganegaraan|pkn/i, FaBalanceScale],
  [/sejarah/i, FaLandmark],
  [/seni|budaya/i, FaPalette],
  [/pjok|olahraga|jasmani/i, FaFutbol],
  [/kewirausahaan|wirausaha/i, FaStore],
  [/ipas|ipa|fisika|kimia|biologi/i, FaFlask],
  [/project|projek|p5/i, FaProjectDiagram],
  [/konseling|bk\b|pengembangan diri/i, FaUserFriends],
  [/potensi|skolastik|tps/i, FaBrain],
];

export function ikonMapel(nama = "") {
  const n = String(nama || "");
  const cocok = ATURAN.find(([pola]) => pola.test(n));
  return cocok ? cocok[1] : FaBookOpen;
}
