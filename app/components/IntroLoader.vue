<script setup lang="ts">
const done = ref(false);
const progress = ref(0);
const emit = defineEmits<{ done: [] }>();
let rafId = 0;
let timer = 0;

function finish() {
  if (done.value) return;
  done.value = true;
  timer = window.setTimeout(() => emit("done"), 350);
}

onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    progress.value = 100;
    finish();
    return;
  }
  const start = performance.now();
  const duration = 1100;
  const tick = (t: number) => {
    const p = Math.min(1, (t - start) / duration);
    progress.value = Math.round((1 - Math.pow(1 - p, 2)) * 100);
    if (p < 1) rafId = requestAnimationFrame(tick);
    else finish();
  };
  rafId = requestAnimationFrame(tick);
});

function skip() {
  progress.value = 100;
  finish();
}

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId);
  clearTimeout(timer);
});
</script>

<template>
  <button
    v-if="!done"
    type="button"
    class="intro-loader fixed inset-0 z-[90] grid w-full cursor-pointer place-items-center bg-th-bg transition-opacity duration-300"
    :aria-label="`Memuat, ${progress} persen. Klik untuk melewati.`"
    @click="skip"
  >
    <span class="sr-only">Memuat situs</span>
    <span class="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-th-text-3">
      {{ progress }}%
    </span>
    <span class="absolute bottom-12 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-th-text-faint">
      please wait
    </span>
  </button>
</template>
