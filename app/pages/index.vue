<script setup lang="ts">
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { articles, experiments, site, stackGroups, works } from "~/data/content";

useSeoMeta({
  title: "Afidh Adra | Software Engineer",
  description:
    "Software Engineer building backend systems, APIs, and developer tools — Rust, Go, and TypeScript.",
});

const featured = works.filter((w) => w.featured);
const firstLetters = site.firstName.split("");
const lastLetters = site.lastName.split("");

let gsapCtx: ReturnType<typeof gsap.context> | undefined;

onMounted(() => {
  gsap.registerPlugin(ScrollTrigger);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  gsapCtx = gsap.context(() => {

  gsap.from(".hero-letter", {
    yPercent: 115,
    duration: 1.05,
    ease: "power4.out",
    stagger: 0.04,
    delay: 1.05,
  });
  gsap.from("[data-hero-fade]", {
    opacity: 0,
    y: 18,
    duration: 0.9,
    ease: "power3.out",
    stagger: 0.12,
    delay: 1.3,
  });

  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 36,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 86%" },
    });
  });

  gsap.fromTo(
    "[data-wave]",
    { scaleY: 0.25, transformOrigin: "bottom" },
    {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "[data-wave]",
        start: "top bottom",
        end: "top 55%",
        scrub: true,
      },
    },
  );
  });
});

onBeforeUnmount(() => gsapCtx?.revert());

const marqueeA = ["systems.", "apis.", "tools.", "interfaces.", "motion.", "scroll."];
const marqueeB = ["rust.", "go.", "typescript.", "python.", "react.", "postgresql."];
</script>

<template>
  <div>
    <!-- HERO -->
    <section
      data-particle="rose" data-ruler="Intro" data-cursor="View"
      class="relative flex min-h-svh flex-col justify-end px-6 pb-10 pt-36 lg:px-[5%]"
    >
      <div class="mx-auto w-full max-w-site">
        <div
          data-hero-fade
          class="flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.3em] text-th-text-3"
        >
          <span>{{ site.role }}</span>
          <LocalTime class="hidden sm:inline" />
          <span class="flex items-center gap-2">
            <span class="pulse-dot inline-block size-2 rounded-full bg-th-accent" aria-hidden="true" />
            {{ site.availability }}
          </span>
        </div>

        <p data-hero-fade class="mt-16 max-w-md text-lg leading-relaxed text-th-text-2 sm:mt-24">
          {{ site.statement }}
        </p>
        <p data-hero-fade class="mt-3 font-hand text-xl text-th-text-3">
          “{{ site.bioLines[0] }}”
        </p>

        <h1
          :aria-label="site.name"
          class="mt-6 select-none text-[19vw] font-extrabold leading-[0.85] tracking-tight sm:text-[15vw] lg:text-[10.5rem]"
        >
          <span class="sr-only">{{ site.name }}</span>
          <span aria-hidden="true" class="block overflow-hidden pb-[0.06em]">
            <span
              v-for="(ch, i) in firstLetters"
              :key="`f-${i}`"
              class="hero-letter inline-block will-change-transform"
              >{{ ch }}</span
            >
          </span>
          <span aria-hidden="true" class="block overflow-hidden pb-[0.08em]">
            <span
              v-for="(ch, i) in lastLetters"
              :key="`l-${i}`"
              class="hero-letter inline-block will-change-transform"
              >{{ ch }}</span
            ><span class="hero-letter inline-block text-th-accent">*</span>
          </span>
        </h1>

        <div data-hero-fade class="mt-8 flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-th-text-3">
          <span>Scroll</span>
          <span aria-hidden="true" class="text-th-accent">↓</span>
          <span class="hidden sm:inline">{{ site.location }} — {{ site.tzLabel }}</span>
        </div>
      </div>
    </section>

    <!-- WAVE -->
    <div aria-hidden="true" class="relative -mb-px">
      <svg
        data-wave
        class="block h-20 w-full text-th-accent sm:h-28"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,120 L1440,120 L1440,30 C1000,105 520,5 0,65 Z"
        />
      </svg>
    </div>

    <!-- SELECTED WORKS -->
    <section data-ruler="Selected works" class="px-6 py-[10vh] lg:px-[5%]">
      <div class="mx-auto max-w-site">
        <p data-reveal class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Recent work</p>
        <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h2 data-reveal class="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <RollText text="Selected works" /><span class="text-th-accent">*</span>
          </h2>
          <p data-reveal class="max-w-sm text-th-text-2">
            Produk yang saya rancang, bangun, dan kirim — di pekerjaan maupun proyek sampingan.
          </p>
        </div>
        <div data-reveal class="mt-10 grid gap-5 lg:grid-cols-2">
          <WorkCard v-for="(work, i) in featured" :key="work.slug" :work="work" :index="i" :particle="['cube', 'torus', 'pylon', 'gift'][i]" />
        </div>
        <NuxtLink
          data-reveal
          to="/works"
          class="mt-10 inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.3em] text-th-accent"
        >
          <span class="underline-link">View all works</span> <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
    </section>

    <!-- MARQUEE -->
    <div aria-hidden="true" class="overflow-hidden border-y border-dashed border-th-border-hard py-4">
      <div class="marquee-track gap-0">
        <span v-for="repeat in 2" :key="`a-${repeat}`" class="flex shrink-0 items-center">
          <span v-for="word in marqueeA" :key="word" class="px-4 text-xl font-semibold lowercase tracking-tight text-th-text-2">{{ word }}</span>
        </span>
      </div>
      <div class="marquee-track reverse mt-2 gap-0">
        <span v-for="repeat in 2" :key="`b-${repeat}`" class="flex shrink-0 items-center">
          <span v-for="word in marqueeB" :key="word" class="px-4 text-xl font-semibold lowercase tracking-tight text-th-text-3">{{ word }}</span>
        </span>
      </div>
    </div>

    <!-- LAB -->
    <section data-particle="cube" data-ruler="Lab" class="px-6 py-[10vh] lg:px-[5%]">
      <div class="mx-auto max-w-site">
        <p data-reveal class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Experiments</p>
        <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h2 data-reveal class="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <RollText text="From the lab" /><span class="text-th-accent">*</span>
          </h2>
          <p data-reveal class="max-w-sm text-th-text-2">
            Eksperimen kecil soal motion dan interaksi — beberapa akhirnya tinggal di situs ini juga.
          </p>
        </div>
        <div data-reveal class="mt-10 border-t border-dashed border-th-border">
          <NuxtLink
            v-for="exp in experiments.slice(0, 3)"
            :key="exp.slug"
            :to="`/lab/${exp.slug}`"
            data-cursor="Open"
            class="group flex items-center justify-between gap-6 border-b border-dashed border-th-border py-6"
          >
            <span>
              <span class="text-2xl font-semibold tracking-tight group-hover:text-th-accent sm:text-3xl">{{ exp.title }}</span>
              <span class="mt-1 block max-w-xl text-th-text-2">{{ exp.description }}</span>
            </span>
            <span class="shrink-0 text-[11px] uppercase tracking-[0.25em] text-th-text-3">{{ exp.tech }} ↗</span>
          </NuxtLink>
        </div>
        <NuxtLink data-reveal to="/lab" class="mt-10 inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.3em] text-th-accent">
          <span class="underline-link">Open the lab</span> <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
    </section>

    <!-- ARTICLES -->
    <section data-particle="typewriter" data-ruler="Writing" class="px-6 py-[10vh] lg:px-[5%]">
      <div class="mx-auto max-w-site">
        <p data-reveal class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Writing</p>
        <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h2 data-reveal class="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <RollText text="Latest articles" /><span class="text-th-accent">*</span>
          </h2>
          <p data-reveal class="max-w-sm text-th-text-2">
            Catatan soal backend, API, dan developer tooling.
          </p>
        </div>
        <div data-reveal class="mt-10 grid gap-5 lg:grid-cols-3">
          <NuxtLink
            v-for="article in articles"
            :key="article.slug"
            :to="`/blog/${article.slug}`"
            data-cursor="Read"
            class="group border border-dashed border-th-border bg-th-raised/60 p-6 backdrop-blur-sm transition-colors hover:border-th-accent"
          >
            <p class="text-[11px] uppercase tracking-[0.25em] text-th-text-3">
              {{ article.category }} · {{ article.readTime }}
            </p>
            <h3 class="mt-4 text-xl font-bold leading-snug tracking-tight group-hover:text-th-accent">
              {{ article.title }}
            </h3>
            <p class="mt-3 text-sm leading-relaxed text-th-text-2">{{ article.excerpt }}</p>
          </NuxtLink>
        </div>
        <NuxtLink data-reveal to="/blog" class="mt-10 inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.3em] text-th-accent">
          <span class="underline-link">All articles</span> <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
    </section>

    <!-- STACK -->
    <section data-particle="textstack" data-ruler="Tech stack" class="px-6 py-[10vh] lg:px-[5%]">
      <div class="mx-auto max-w-site">
        <p data-reveal class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Toolbox</p>
        <h2 data-reveal class="mt-3 text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          <RollText text="Tech stack" /><span class="text-th-accent">*</span>
        </h2>
        <p data-reveal class="mt-4 max-w-md text-th-text-2">
          Tool yang paling sering saya pakai, dari sistem sampai UI.
        </p>
        <div data-reveal class="mt-10 grid gap-px border border-dashed border-th-border bg-th-border sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="group in stackGroups" :key="group.label" class="bg-th-bg/85 p-6 backdrop-blur-sm">
            <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-accent">{{ group.label }}</h3>
            <ul class="mt-4 space-y-2.5 text-lg font-medium">
              <li v-for="item in group.items" :key="item">
                {{ item }}<span class="text-th-accent">*</span>
              </li>
            </ul>
          </div>
        </div>
        <p data-reveal class="mt-6 font-hand text-xl text-th-text-3">try the terminal — press &gt;_ above</p>
      </div>
    </section>
  </div>
</template>
