export const site = {
  name: "Afidh Adra",
  firstName: "Afidh",
  lastName: "Adra",
  handle: "afidhadra",
  role: "Software Engineer",
  location: "Indonesia",
  tz: "Asia/Jakarta",
  tzLabel: "WIB",
  statement:
    "I build backend systems, APIs, and the developer tools behind them.",
  bioLines: [
    "Building systems in the shadows.",
    "Debugging until the world makes sense.",
  ],
  availability: "Available for work",
  github: "https://github.com/afidhadra",
  email: "",
};

export interface Work {
  slug: string;
  title: string;
  category: string;
  stack: string[];
  description: string;
  repo: string;
  featured?: boolean;
  word: string;
  gradient: string;
  poster?: string;
}

export const works: Work[] = [
  {
    slug: "tuiedb",
    title: "TUIdb",
    category: "Developer Tool",
    stack: ["Go", "TUI", "Docker", "Podman"],
    description:
      "CLI dan TUI interaktif untuk mengelola database containerized di Docker/Podman — dibuat agar urusan database lokal tidak lagi lewat belasan perintah manual.",
    repo: "TUIdb",
    poster: "/images/poster-tuiedb.svg",
    word: "TUIdb",
    gradient: "linear-gradient(135deg, #1e1b4b 0%, #6d28d9 58%, #111827 115%)",
    featured: true,
  },
  {
    slug: "sistem-absensi",
    title: "Sistem Absensi",
    category: "Web Application",
    stack: ["Go", "React", "PostgreSQL"],
    description:
      "Sistem absensi dinamis multi-instansi — satu codebase, banyak penyewa, jadwal dan aturan kehadiran yang bisa dikonfigurasi per instansi.",
    repo: "SISTEM-ABSENSI",
    poster: "/images/poster-sistem-absensi.svg",
    word: "ABSENSI",
    gradient: "linear-gradient(135deg, #7c2d12 0%, #ea580c 58%, #111827 115%)",
    featured: true,
  },
  {
    slug: "absensi-gps-api",
    title: "Absensi GPS API",
    category: "Backend Service",
    stack: ["Rust"],
    description:
      "API absensi berbasis GPS dengan validasi lokasi di sisi server, ditulis dalam Rust untuk throughput dan keamanan yang lebih ketat.",
    repo: "absensi-gps-api",
    poster: "/images/poster-absensi-gps-api.svg",
    word: "GPS",
    gradient: "linear-gradient(135deg, #022c22 0%, #059669 58%, #111827 115%)",
    featured: true,
  },
  {
    slug: "frozen-pos-api",
    title: "Frozen POS API",
    category: "Backend Service",
    stack: ["Go", "REST API"],
    description:
      "Backend point-of-sale untuk bisnis frozen food — katalog produk, transaksi, dan laporan penjualan melalui REST API.",
    repo: "frozen-pos-api",
    poster: "/images/poster-frozen-pos-api.svg",
    word: "FROZEN",
    gradient: "linear-gradient(135deg, #082f49 0%, #0284c7 58%, #111827 115%)",
    featured: true,
  },
  {
    slug: "simaktif",
    title: "SIMAKTIF",
    category: "Web Application",
    stack: ["TypeScript", "React"],
    description:
      "Sistem Informasi Mahasiswa Aktif — pendataan dan pelaporan aktivitas mahasiswa dalam satu aplikasi web.",
    repo: "SIMAKTIF",
    poster: "/images/poster-simaktif.svg",
    word: "SIMAKTIF",
    gradient: "linear-gradient(135deg, #500724 0%, #db2777 58%, #111827 115%)",
  },
  {
    slug: "baraya-group",
    title: "Baraya Group",
    category: "Web Application",
    stack: ["TypeScript"],
    description:
      "Aplikasi web untuk Baraya Group dengan fokus alur bisnis dan pengelolaan data operasional.",
    repo: "BARAYA-GROUP",
    poster: "/images/poster-baraya-group.svg",
    word: "BARAYA",
    gradient: "linear-gradient(135deg, #1a2e05 0%, #65a30d 58%, #111827 115%)",
  },
];

export interface Article {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  date: string;
  readTime: string;
}

export const articles: Article[] = [
  {
    slug: "membangun-absensi-multi-instansi",
    title: "Membangun Sistem Absensi Multi-Instansi dengan Go dan PostgreSQL",
    category: "backend",
    excerpt:
      "Satu codebase untuk banyak penyewa: skema data, isolasi tenant, dan konfigurasi jadwal per instansi — pelajaran dari sistem absensi yang dipakai banyak tempat.",
    date: "2026",
    readTime: "8 min read",
  },
  {
    slug: "tui-untuk-database-lokal",
    title: "TUIdb: Mengelola Database Docker dari Terminal",
    category: "tools",
    excerpt:
      "Kenapa saya membuat TUI untuk database lokal, bagaimana state container dipetakan, dan trade-off antara CLI, TUI, dan GUI untuk developer tool.",
    date: "2026",
    readTime: "6 min read",
  },
  {
    slug: "validasi-gps-di-server",
    title: "Validasi GPS di Sisi Server: Jangan Percaya Klien",
    category: "backend",
    excerpt:
      "Koordinat dari klien selalu bisa dimanipulasi. Strategi validasi server-side untuk absensi GPS — radius, riwayat lokasi, dan deteksi anomali sederhana.",
    date: "2026",
    readTime: "7 min read",
  },
];

export interface Experiment {
  slug: string;
  title: string;
  description: string;
  tech: string;
}

export const experiments: Experiment[] = [
  {
    slug: "particle-morph",
    title: "Particle Morph",
    description:
      "20 ribu titik GPU yang berpindah bentuk mengikuti section — mawar, torus, kubus, hingga teks — digerakkan steering physics di shader.",
    tech: "Three.js / WebGL",
  },
  {
    slug: "terminal-mode",
    title: "Terminal Mode",
    description:
      "Seluruh situs sebagai terminal sungguhan: filesystem virtual, perintah ls/cd/cat/tree, Tab-completion, dan riwayat perintah.",
    tech: "TypeScript",
  },
  {
    slug: "dashed-blueprint",
    title: "Dashed Blueprint",
    description:
      "Sistem garis putus-putus sebagai motif grid — semua pemisah section digambar dari satu pola repeating gradient.",
    tech: "CSS",
  },
  {
    slug: "scroll-wave",
    title: "Scroll Wave",
    description:
      "Gelombang oranye antar-section yang digerakkan ScrollTrigger, menandai jeda antara hero dan konten berikutnya.",
    tech: "GSAP",
  },
  {
    slug: "roll-text",
    title: "Roll Text",
    description:
      "Typografi link yang bergulir dua lapis saat hover — teks duplikat disembunyikan di bawah dan naik menggantikan aslinya.",
    tech: "CSS",
  },
  {
    slug: "theme-tokens",
    title: "Theme Tokens",
    description:
      "Dua tema dari satu set CSS variables: dark murni dan light hangat, dipetakan ke utility Tailwind agar konsisten di semua komponen.",
    tech: "Tailwind v4",
  },
];

export const stackGroups: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Rust", "Go", "TypeScript", "Python", "Shell"] },
  { label: "Backend", items: ["REST API", "PostgreSQL", "Docker"] },
  { label: "Frontend", items: ["React", "Vue", "Nuxt", "Tailwind CSS"] },
  { label: "Tools", items: ["Git", "GitHub", "Podman", "Linux"] },
];

export const aboutText = [
  "AFIDH ADRA",
  "────────────",
  `role      ${site.role}`,
  `based     ${site.location}`,
  "",
  "I build backend systems, APIs, and developer tools.",
  "Try `ls works` or `cat contact.txt`.",
].join("\n");

export const contactText = [
  "CONTACT",
  "───────",
  `github    github.com/${site.handle}`,
  `status    ${site.availability}`,
  `based     ${site.location} (${site.tzLabel})`,
].join("\n");

export const stackText = [
  "TECH STACK",
  "──────────",
  ...stackGroups.flatMap((g) =>
    g.items.map((item) => `  • ${item.padEnd(14)} ${g.label.toLowerCase()}`),
  ),
].join("\n");
