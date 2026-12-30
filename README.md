# porto-afidh

Situs portofolio pribadi Afidh.

Desain terinspirasi dari portofolio editorial gelap dengan tipografi besar,
aksen oranye, garis putus-putus, partikel morph WebGL (GPU), dan terminal mode —
diimplementasikan ulang dari nol dengan kode, aset, dan konten sendiri.

## Menjalankan

```bash
npm install
npm run dev      # pengembangan
npm run build    # build produksi
npm run preview  # pratinjau hasil build
```

Stack: Nuxt 4, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis.

## Struktur

- `app/data/content.ts` — semua konten (profil, karya, artikel, eksperimen, stack) dalam satu file
- `app/components/ParticleCanvas.vue` — layer partikel global yang berubah bentuk mengikuti section
- `app/components/TerminalOverlay.vue` — situs versi terminal dengan filesystem virtual
- `app/pages/` — beranda, `/works`, `/blog`, `/lab`, `/demos`

## Status

Sudah: fondasi visual dark/light, header + menu fullscreen, terminal mode,
partikel WebGL (20 ribu titik GPU, berwarna, bentukan per-section, pecah saat
kursor menyentuh), carousel 3D untuk `/works`, transisi halaman dual-layer
clip-path, cursor chip, scroll ruler, dan halaman detail artikel/eksperimen.
