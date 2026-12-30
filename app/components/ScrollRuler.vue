<script setup lang="ts">
interface RulerSection { label: string; el: HTMLElement }

const route = useRoute();
const rootEl = ref<HTMLElement | null>(null);
const progressEl = ref<HTMLDivElement | null>(null);
const sections = ref<RulerSection[]>([]);
const activeLabel = ref("");

let raf = 0;
let targetProgress = 0;
let currentProgress = 0;
let ticking = false;

const TICKS = Array.from({ length: 41 }, (_, i) => i);

function collect() {
  sections.value = [...document.querySelectorAll<HTMLElement>("[data-ruler]")].map((el) => ({
    label: el.dataset.ruler ?? "",
    el,
  })).filter((s) => s.label);
}

function measure() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  targetProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  const probe = window.scrollY + window.innerHeight * 0.45;
  let active = sections.value[0]?.label ?? "";
  for (const s of sections.value) {
    if (s.el.offsetTop <= probe) active = s.label;
  }
  activeLabel.value = active;
}

function loop() {
  currentProgress += (targetProgress - currentProgress) * 0.14;
  if (progressEl.value) {
    progressEl.value.style.height = `${currentProgress * 100}%`;
  }
  raf = requestAnimationFrame(loop);
}

function onScroll() {
  measure();
}

function goTo(el: HTMLElement) {
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

watch(
  () => route.path,
  async () => {
    await nextTick();
    collect();
    measure();
  },
);

onMounted(() => {
  collect();
  measure();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure);
  raf = requestAnimationFrame(loop);
  ticking = true;
  void ticking;
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", measure);
});
</script>

<template>
  <div
    v-if="sections.length > 1"
    ref="rootEl"
    class="group fixed right-2 top-1/2 z-30 hidden h-56 w-8 -translate-y-1/2 md:block lg:right-[2.5%]"
    aria-label="Scroll progress"
  >
    <div class="relative h-full w-full">
      <!-- base ticks -->
      <div class="absolute right-0 top-0 h-full w-full">
        <span
          v-for="i in TICKS"
          :key="`b-${i}`"
          class="absolute right-0 h-px bg-th-text-faint"
          :class="i % 5 === 0 ? 'w-4' : 'w-2'"
          :style="{ top: `${(i / (TICKS.length - 1)) * 100}%` }"
        />
      </div>
      <!-- progress ticks -->
      <div ref="progressEl" class="absolute right-0 top-0 h-0 w-full overflow-hidden">
        <span
          v-for="i in TICKS"
          :key="`p-${i}`"
          class="absolute right-0 h-px bg-th-accent"
          :class="i % 5 === 0 ? 'w-4' : 'w-2'"
          :style="{ top: `${(i / (TICKS.length - 1)) * 100}%` }"
        />
      </div>
      <!-- section list on hover -->
      <div
        class="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 space-y-1.5 text-right opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100"
      >
        <button
          v-for="s in sections"
          :key="s.label"
          type="button"
          class="block w-full whitespace-nowrap text-right text-[10px] uppercase tracking-[0.25em] transition-colors"
          :class="s.label === activeLabel ? 'text-th-accent' : 'text-th-text-3 hover:text-th-text'"
          @click="goTo(s.el)"
        >
          {{ s.label }}
        </button>
      </div>
    </div>
  </div>
</template>
