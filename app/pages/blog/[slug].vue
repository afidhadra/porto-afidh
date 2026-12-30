<script setup lang="ts">
import { articles } from "~/data/content";

interface Section { heading: string; paragraphs: string[]; code?: string }

const articleBodies: Record<string, { intro: string[]; sections: Section[] }> = {
  "membangun-absensi-multi-instansi": {
    intro: [
      "Sebagian besar sistem absensi dibangun untuk satu organisasi. Masalahnya muncul saat sistem yang sama harus dipakai sekolah, kantor, dan komunitas yang berbeda — masing-masing dengan jam masuk, toleransi keterlambatan, dan aturan lemburnya sendiri.",
      "Pendekatan yang saya pakai adalah multi-instansi dalam satu codebase: satu deployment, banyak tenant, dan konfigurasi per tenant yang dibaca saat runtime — bukan fork kode per klien.",
    ],
    sections: [
      {
        heading: "Skema data per tenant",
        paragraphs: [
          "Setiap tabel transaksional membawa tenant_id, dan setiap query wajib melewati tenant tersebut. Kunci uniknya pun komposit — (tenant_id, user_id, tanggal) — supaya tidak ada tabrakan antar-instansi yang bocor menjadi kebocoran data.",
          "Konfigurasi jadwal disimpan sebagai baris data, bukan konstanta di kode: jam masuk, toleransi menit, hari libur. Mengubah aturan untuk satu instansi tidak perlu redeploy.",
        ],
        code: "-- aturan per tenant, dibaca saat runtime\nCREATE TABLE attendance_rules (\n  tenant_id   BIGINT NOT NULL,\n  work_start  TIME   NOT NULL,\n  tolerance_min INT  NOT NULL DEFAULT 15,\n  PRIMARY KEY (tenant_id)\n);",
      },
      {
        heading: "Isolasi query yang tidak bisa dilupakan",
        paragraphs: [
          "Isolasi tenant paling sering jebol bukan karena arsitektur, tapi karena satu query yang lupa menyertakan tenant_id. Solusinya: tenant selalu datang dari konteks request yang terverifikasi token, tidak pernah dari body yang dikirim klien.",
          "Di lapisan repository, tenant_id adalah parameter wajib di setiap method. Compiler membantu — method tanpa tenant tidak bisa dipanggil.",
        ],
      },
      {
        heading: "Trade-off yang saya terima",
        paragraphs: [
          "Satu database untuk semua tenant berarti satu kegagalan berdampak ke semua orang, dan backup harus granular sampai level tenant. Sebagai gantinya operasional jauh lebih sederhana: satu pipeline deploy, satu set migrasi, satu dashboard.",
          "Untuk skala ini — puluhan hingga ratusan instansi — trade-off itu jelas menang.",
        ],
      },
    ],
  },
  "tui-untuk-database-lokal": {
    intro: [
      "Setiap developer punya ritual yang sama di pagi hari: menyalakan database lokal lewat Docker, menunggu, lalu mengetik docker ps untuk memastikan semuanya hidup. TUIdb lahir dari ritual yang berulang itu.",
    ],
    sections: [
      {
        heading: "Kenapa TUI, bukan GUI atau script?",
        paragraphs: [
          "GUI terlalu berat untuk sekadar start/stop container. Script shell cepat ditulis tapi rapuh dan tidak bisa menjelaskan dirinya sendiri. TUI berada di tengah: interaktif, ringan, dan tetap hidup di terminal tempat developer memang menghabiskan hari.",
        ],
        code: "$ tuiedb\n  postgres-16   running   5432\n> redis-7       stopped   6379\n  mysql-8       running   3306",
      },
      {
        heading: "Memetakan state container",
        paragraphs: [
          "DTO Docker/Podman tidak seragam antara kedua runtime. TUIdb menormalisasinya ke satu model internal — nama, image, status, port — lalu semua tampilan membaca model itu, bukan output mentah CLI.",
          "Perbedaan engine ditangani di satu lapisan adapter. Saat pindah dari Docker ke Podman, yang berubah hanya adapter-nya; TUI tidak tahu apa-apa.",
        ],
      },
      {
        heading: "Trade-off CLI, TUI, GUI",
        paragraphs: [
          "CLI menang untuk otomasi dan scripting. GUI menang untuk eksplorasi visual. TUI menang untuk loop iterasi cepat di terminal. Memilih yang tepat bukan soal teknologi termutakhir — tapi soal di mana pengguna sebenarnya bekerja.",
        ],
      },
    ],
  },
  "validasi-gps-di-server": {
    intro: [
      "Koordinat GPS yang dikirim aplikasi absensi terlihat meyakinkan di layar. Masalahnya: angka itu bisa diisi apa saja oleh klien yang dimodifikasi. Validasi yang sesungguhnya harus terjadi di server.",
    ],
    sections: [
      {
        heading: "Kenapa klien tidak boleh dipercaya",
        paragraphs: [
          "Aplikasi yang di-root, emulator, atau proxy bisa mengirim koordinat kantor dari mana saja. Server yang menerima koordinat tanpa memeriksa apa pun pada dasarnya mempercayai perangkat yang tidak dikendalikan — itu bukan validasi, itu sekadar pencatatan.",
        ],
      },
      {
        heading: "Radius, riwayat, dan kecepatan yang mustahil",
        paragraphs: [
          "Tiga pemeriksaan murah sudah menaikkan biaya manipulasi secara drastis: jarak titik absen ke titik kantor harus di dalam radius, tidak boleh ada lompatan lokasi yang mustahil dalam waktu singkat, dan riwayat harian harus konsisten.",
          "Tidak ada satu pemeriksaan yang sempurna. Tujuannya menaikkan usaha manipulasi sampai tidak lagi sepadan untuk sekadar absen dari rumah.",
        ],
        code: "// jarak haversine antara titik absen dan titik kantor\nfunc withinRadius(lat, lon, officeLat, officeLon, radiusM float64) bool {\n  return haversineMeters(lat, lon, officeLat, officeLon) <= radiusM\n}",
      },
      {
        heading: "Catat semuanya, vonis belakangan",
        paragraphs: [
          "Setiap percobaan absensi — termasuk yang ditolak — disimpan mentah beserta alasannya. Pola manipulasi jarang terlihat dari satu kejadian, tapi sangat jelas dari seratus kejadian. Data itu yang membuat aturan validasi bisa diperketat tanpa menuduh orang yang salah.",
        ],
      },
    ],
  },
};

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));
const index = computed(() => articles.findIndex((a) => a.slug === slug.value));
const article = computed(() => (index.value >= 0 ? articles[index.value] : undefined));

if (!article.value) {
  throw createError({ statusCode: 404, statusMessage: "Artikel tidak ditemukan" });
}

const body = computed(() => articleBodies[slug.value]);
const prevArticle = computed(() => (index.value > 0 ? articles[index.value - 1] : undefined));
const nextArticle = computed(() =>
  index.value < articles.length - 1 ? articles[index.value + 1] : undefined,
);

useSeoMeta({
  title: computed(() => `${article.value!.title} | Afidh Adra`),
  description: computed(() => article.value!.excerpt),
});
</script>

<template>
  <article v-if="article && body" class="px-6 pb-[10vh] pt-40 lg:px-[5%]">
    <div class="mx-auto max-w-3xl">
      <NuxtLink to="/blog" class="text-[11px] uppercase tracking-[0.3em] text-th-text-3 transition-colors hover:text-th-accent">
        « Articles
      </NuxtLink>

      <p class="mt-10 text-[11px] uppercase tracking-[0.3em] text-th-accent">{{ article.category }}</p>
      <h1 class="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">{{ article.title }}</h1>
      <p class="mt-6 text-lg leading-relaxed text-th-text-2">{{ article.excerpt }}</p>

      <dl class="mt-10 grid grid-cols-2 gap-6 border-y border-dashed border-th-border py-6 text-sm sm:grid-cols-4">
        <div>
          <dt class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Published</dt>
          <dd class="mt-1.5">{{ article.date }}</dd>
        </div>
        <div>
          <dt class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Category</dt>
          <dd class="mt-1.5">{{ article.category }}</dd>
        </div>
        <div>
          <dt class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Reading time</dt>
          <dd class="mt-1.5">{{ article.readTime }}</dd>
        </div>
        <div>
          <dt class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Author</dt>
          <dd class="mt-1.5">Afidh Adra</dd>
        </div>
      </dl>

      <div class="mt-10 space-y-5 text-[1.05rem] leading-relaxed text-th-text-2">
        <p v-for="(para, i) in body.intro" :key="i">{{ para }}</p>
      </div>

      <section v-for="section in body.sections" :key="section.heading" class="mt-12">
        <h2 class="text-2xl font-bold tracking-tight text-th-text sm:text-3xl">{{ section.heading }}<span class="text-th-accent">*</span></h2>
        <div class="mt-4 space-y-5 text-[1.05rem] leading-relaxed text-th-text-2">
          <p v-for="(para, i) in section.paragraphs" :key="i">{{ para }}</p>
        </div>
        <pre
          v-if="section.code"
          class="mt-6 overflow-x-auto border border-dashed border-th-border-hard bg-th-inset/60 p-5 font-mono text-[13px] leading-relaxed text-th-text-2"
        ><code>{{ section.code }}</code></pre>
      </section>

      <nav class="mt-16 grid gap-5 border-t border-dashed border-th-border pt-8 sm:grid-cols-2" aria-label="Artikel lain">
        <NuxtLink
          v-if="prevArticle"
          :to="`/blog/${prevArticle.slug}`"
          data-cursor="Previous"
          class="group"
        >
          <span class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">← Previous</span>
          <span class="mt-2 block font-semibold leading-snug group-hover:text-th-accent">{{ prevArticle.title }}</span>
        </NuxtLink>
        <span v-else />
        <NuxtLink
          v-if="nextArticle"
          :to="`/blog/${nextArticle.slug}`"
          data-cursor="Next"
          class="group text-right"
        >
          <span class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Next →</span>
          <span class="mt-2 block font-semibold leading-snug group-hover:text-th-accent">{{ nextArticle.title }}</span>
        </NuxtLink>
      </nav>
    </div>
  </article>
</template>
