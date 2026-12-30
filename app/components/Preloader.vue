<script setup lang="ts">
const progress = ref(0);
const done = ref(false);
const emit = defineEmits<{ done: [] }>();
let finished = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let rafId = 0;

onMounted(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    progress.value = 100;
    finish();
    return;
  }
  const start = performance.now();
  const duration = 900;
  const tick = (t: number) => {
    if (finished) return;
    const p = Math.min(1, (t - start) / duration);
    progress.value = Math.round((1 - Math.pow(1 - p, 3)) * 100);
    if (p < 1) rafId = requestAnimationFrame(tick);
    else finish();
  };
  rafId = requestAnimationFrame(tick);
});

function finish() {
  if (finished) return;
  finished = true;
  timer = setTimeout(() => {
    done.value = true;
    emit("done");
  }, 180);
}

function skip() {
  progress.value = 100;
  finish();
}

onBeforeUnmount(() => {
  finished = true;
  cancelAnimationFrame(rafId);
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <button
    v-if="!done"
    type="button"
    class="preloader fixed inset-0 z-[100] grid w-full cursor-pointer place-items-center bg-th-bg transition-opacity duration-500"
    aria-label="Skip loading"
    @click="skip"
  >
    <span class="sr-only">Memuat situs… tekan untuk melewati animasi loading.</span>
    <span aria-hidden="true" class="font-hand text-xl text-th-text-3">loading the fun part…</span>
    <span
      aria-hidden="true"
      class="absolute bottom-6 right-8 font-bit text-6xl text-th-accent tabular-nums sm:text-7xl"
    >
      {{ progress }}<span class="align-top text-3xl">%</span>
    </span>
  </button>
</template>
