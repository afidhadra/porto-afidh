<script setup lang="ts">
import { experiments } from "~/data/content";

useSeoMeta({
  title: "Lab | Afidh Adra",
  description: "Experiments in motion, type, and interaction.",
});
</script>

<template>
  <div data-particle="cube" class="px-6 pb-[10vh] pt-40 lg:px-[5%]">
    <div class="mx-auto max-w-site">
      <p class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Experiments</p>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h1 class="text-6xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
          <RollText text="Lab" /><span class="text-th-accent">*</span>
        </h1>
        <p class="max-w-sm text-th-text-2">
          Eksperimen komponen dan creative code. Sebagian besar akhirnya tinggal di situs ini juga — termasuk yang sedang kamu lihat sekarang.
        </p>
      </div>
      <div class="mt-12 border-t border-dashed border-th-border">
        <div
          v-for="(exp, i) in experiments"
          :key="exp.slug"
          class="group flex items-center justify-between gap-6 border-b border-dashed border-th-border py-7"
        >
          <div class="flex items-start gap-5">
            <span class="font-bit text-sm text-th-text-3">0{{ i + 1 }}</span>
            <div>
              <h2 class="text-2xl font-semibold tracking-tight sm:text-3xl">
                <NuxtLink :to="`/lab/${exp.slug}`" data-cursor="Open" class="transition-colors hover:text-th-accent">
                  {{ exp.title }}
                </NuxtLink>
              </h2>
              <p class="mt-1 max-w-xl text-th-text-2">{{ exp.description }}</p>
            </div>
          </div>
          <span class="shrink-0 text-[11px] uppercase tracking-[0.25em] text-th-text-3">{{ exp.tech }}</span>
        </div>
      </div>
      <p class="mt-8 font-hand text-xl text-th-text-3">hint: the &gt;_ button runs a whole site inside a terminal</p>
    </div>
  </div>
</template>
