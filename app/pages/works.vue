<script setup lang="ts">
import { works } from "~/data/content";

useSeoMeta({
  title: "Works | Afidh Adra",
  description: "Everything shipped across backend services, APIs, and developer tools.",
});
</script>

<template>
  <div data-particle="gift" class="px-6 pb-[10vh] pt-40 lg:px-[5%]">
    <div class="mx-auto max-w-site">
      <p class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Archive</p>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h1 class="text-6xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
          <RollText text="Works" /><span class="text-th-accent">*</span>
        </h1>
        <p class="max-w-sm text-th-text-2">
          Semua yang pernah saya kirim — backend services, API, dan developer tools. Klik kartu untuk membuka repo-nya.
        </p>
      </div>
      <div class="mt-12 grid gap-5 lg:grid-cols-2">
        <WorkCard v-for="(work, i) in works" :key="work.slug" :work="work" :index="i" />
      </div>
    </div>
  </div>
</template>
