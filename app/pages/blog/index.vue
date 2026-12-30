<script setup lang="ts">
import { articles } from "~/data/content";

useSeoMeta({
  title: "Articles | Afidh Adra",
  description: "Notes on backend systems, APIs, and developer tooling.",
});
</script>

<template>
  <div data-particle="typewriter" class="px-6 pb-[10vh] pt-40 lg:px-[5%]">
    <div class="mx-auto max-w-site">
      <p class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Writing</p>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h1 class="text-6xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
          <RollText text="Articles" /><span class="text-th-accent">*</span>
        </h1>
        <p class="max-w-sm text-th-text-2">
          Catatan soal backend, API, dan developer tooling — ditulis dari proyek nyata di atas.
        </p>
      </div>
      <div class="mt-12 border-t border-dashed border-th-border">
        <article
          v-for="article in articles"
          :key="article.slug"
          class="grid gap-3 border-b border-dashed border-th-border py-8 sm:grid-cols-[10rem_1fr] sm:gap-8"
        >
          <p class="text-[11px] uppercase tracking-[0.25em] text-th-text-3">
            {{ article.category }}<br class="hidden sm:block" />
            <span class="text-th-accent">{{ article.date }}</span> · {{ article.readTime }}
          </p>
          <div>
            <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">
              <NuxtLink :to="`/blog/${article.slug}`" data-cursor="Read" class="transition-colors hover:text-th-accent">
                {{ article.title }}
              </NuxtLink>
            </h2>
            <p class="mt-3 max-w-2xl leading-relaxed text-th-text-2">{{ article.excerpt }}</p>
          </div>
        </article>
      </div>
      <p class="mt-8 font-hand text-xl text-th-text-3">full texts coming soon — the projects are already on GitHub</p>
    </div>
  </div>
</template>
