<script setup lang="ts">
import { experiments } from "~/data/content";
import { useTerminalOpen } from "~/composables/useSiteUi";

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));
const index = computed(() => experiments.findIndex((e) => e.slug === slug.value));
const experiment = computed(() => (index.value >= 0 ? experiments[index.value] : undefined));

if (!experiment.value) {
  throw createError({ statusCode: 404, statusMessage: "Eksperimen tidak ditemukan" });
}

const nextExperiment = computed(() =>
  index.value < experiments.length - 1 ? experiments[index.value + 1] : experiments[0],
);
const terminalOpen = useTerminalOpen();

useSeoMeta({
  title: computed(() => `${experiment.value!.title} | Afidh Adra`),
  description: computed(() => experiment.value!.description),
});
</script>

<template>
  <div v-if="experiment" class="px-6 pb-[10vh] pt-40 lg:px-[5%]">
    <div class="mx-auto max-w-site">
      <div class="flex items-center justify-between border-b border-dashed border-th-border pb-4 text-[11px] uppercase tracking-[0.3em] text-th-text-3">
        <NuxtLink to="/lab" data-cursor="Back" class="transition-colors hover:text-th-accent">« Lab</NuxtLink>
        <span>{{ experiment.tech }}</span>
      </div>

      <div class="grid gap-8 border-b border-dashed border-th-border py-10 lg:grid-cols-2">
        <div>
          <p class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Experiment</p>
          <h1 class="mt-3 text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
            {{ experiment.title }}<span class="text-th-accent">*</span>
          </h1>
        </div>
        <p class="max-w-md self-end text-lg leading-relaxed text-th-text-2 lg:justify-self-end">
          {{ experiment.description }}
        </p>
      </div>

      <!-- live stage -->
      <div
        class="relative mt-10 flex min-h-[52vh] flex-col items-center justify-center border border-dashed border-th-border-hard bg-th-raised/40 p-8 text-center"
      >
        <span class="font-bit text-7xl text-th-text-faint" aria-hidden="true">
          {{ String(index + 1).padStart(2, "0") }}
        </span>
        <p class="mt-6 max-w-md text-th-text-2">
          <template v-if="experiment.slug === 'particle-morph'">
            Bentuk yang sedang aktif ada di seluruh halaman ini — mawar di hero, kubus di section lab, teks di stack. Scroll untuk melihatnya bermetamorfosis, atau gerakkan kursor ke atasnya sampai pecah.
          </template>
          <template v-else-if="experiment.slug === 'terminal-mode'">
            Seluruh situs ini bisa dijelajahi dari terminal — termasuk daftar eksperimen ini. Buka terminalnya dan ketik <code class="font-mono text-th-accent">ls lab</code>.
          </template>
          <template v-else>
            Eksperimen ini hidup di halaman beranda dan komponen di seluruh situs. Kembali ke beranda untuk melihatnya bekerja dalam konteks.
          </template>
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
            v-if="experiment.slug === 'particle-morph'"
            to="/"
            data-cursor="Home"
            class="border border-th-accent px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] text-th-accent transition-colors hover:bg-th-accent hover:text-black"
          >
            Lihat di beranda
          </NuxtLink>
          <button
            v-else-if="experiment.slug === 'terminal-mode'"
            type="button"
            class="border border-th-accent px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] text-th-accent transition-colors hover:bg-th-accent hover:text-black"
            @click="terminalOpen = true"
          >
            Buka terminal
          </button>
          <NuxtLink
            v-else
            to="/"
            data-cursor="Home"
            class="border border-th-accent px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] text-th-accent transition-colors hover:bg-th-accent hover:text-black"
          >
            Lihat di beranda
          </NuxtLink>
          <NuxtLink
            to="/lab"
            class="border border-th-border-hard px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] text-th-text-2 transition-colors hover:border-th-accent hover:text-th-accent"
          >
            Semua eksperimen
          </NuxtLink>
        </div>
      </div>

      <NuxtLink
        v-if="nextExperiment"
        :to="`/lab/${nextExperiment.slug}`"
        data-cursor="Next"
        class="group mt-10 flex items-center justify-between gap-6 border border-dashed border-th-border bg-th-raised/40 p-6 transition-colors hover:border-th-accent sm:p-8"
      >
        <span>
          <span class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Next experiment</span>
          <span class="mt-2 block text-2xl font-bold tracking-tight group-hover:text-th-accent sm:text-3xl">
            {{ nextExperiment.title }}<span class="text-th-accent">*</span>
          </span>
        </span>
        <span class="shrink-0 text-[11px] uppercase tracking-[0.25em] text-th-text-3">{{ nextExperiment.tech }} ↗</span>
      </NuxtLink>
    </div>
  </div>
</template>
