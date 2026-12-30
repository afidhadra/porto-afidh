<script setup lang="ts">
import { site, works } from "~/data/content";

useSeoMeta({
  title: "Demos | Afidh Adra",
  description: "Repositories and running code behind the projects.",
});
</script>

<template>
  <div data-particle="flower" class="px-6 pb-[10vh] pt-40 lg:px-[5%]">
    <div class="mx-auto max-w-site">
      <p class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Showcase</p>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h1 class="text-6xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
          <RollText text="Demos" /><span class="text-th-accent">*</span>
        </h1>
        <p class="max-w-sm text-th-text-2">
          Kode sumber di balik setiap karya — terbuka di GitHub untuk dibaca dan dijalankan.
        </p>
      </div>
      <div class="mt-12 border-t border-dashed border-th-border">
        <a
          v-for="work in works"
          :key="work.slug"
          :href="`${site.github}/${work.repo}`"
          target="_blank"
          rel="noopener"
          class="group flex items-center justify-between gap-6 border-b border-dashed border-th-border py-6"
        >
          <span>
            <span class="text-2xl font-semibold tracking-tight group-hover:text-th-accent">{{ work.title }}</span>
            <span class="mt-1 block text-sm text-th-text-3">github.com/{{ site.handle }}/{{ work.repo }}</span>
          </span>
          <span aria-hidden="true" class="text-xl text-th-text-3 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-th-accent">↗</span>
        </a>
      </div>
    </div>
  </div>
</template>
