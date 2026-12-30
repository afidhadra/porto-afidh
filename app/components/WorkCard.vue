<script setup lang="ts">
import type { Work } from "~/data/content";
import { site } from "~/data/content";
import PosterImage from "~/components/PosterImage.vue";

withDefaults(defineProps<{ work: Work; index: number; particle?: string }>(), { particle: undefined });
</script>

<template>
  <a
    :href="`${site.github}/${work.repo}`"
    target="_blank"
    rel="noopener"
    class="group relative block border border-dashed border-th-border bg-th-raised/60 transition-colors hover:border-th-accent"
    :aria-label="`${work.title} di GitHub`"
    :data-particle="particle"
    data-cursor="View repo"
  >
    <div class="relative mt-1 aspect-[16/7] overflow-hidden border-b border-dashed border-th-border">
      <PosterImage
        :poster="work.poster"
        :alt="`Poster ${work.title}`"
        :gradient="work.gradient"
      />
      <span
        class="absolute left-3 top-3 border border-dashed border-white/40 bg-black/40 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-white/80"
        aria-hidden="true"
      >
        {{ work.title }}
      </span>
    </div>
    <div class="p-6 sm:p-8">
      <div class="flex items-start justify-between gap-4">
        <span class="font-bit text-sm text-th-text-3">0{{ index + 1 }}</span>
        <span
          aria-hidden="true"
          class="text-xl text-th-text-3 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-th-accent"
          >↗</span
        >
      </div>
      <h3 class="mt-10 text-3xl font-bold tracking-tight sm:text-4xl">
      <RollText :text="work.title" />
    </h3>
    <p class="mt-1 text-[11px] uppercase tracking-[0.3em] text-th-accent">{{ work.category }}</p>
    <p class="mt-4 max-w-md leading-relaxed text-th-text-2">{{ work.description }}</p>
    <ul class="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
      <li
        v-for="s in work.stack"
        :key="s"
        class="border border-th-border-hard px-2.5 py-1 text-[11px] uppercase tracking-[0.15em] text-th-text-2"
      >
        {{ s }}
      </li>
    </ul>
    </div>
  </a>
</template>
