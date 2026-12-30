<script setup lang="ts">
import { site, works } from "~/data/content";
import PosterImage from "~/components/PosterImage.vue";

const stageEl = ref<HTMLElement | null>(null);
const bendEl = ref<HTMLDivElement | null>(null);
const itemEls = ref<HTMLElement[]>([]);
const activeIdx = ref(0);
const hintVisible = ref(true);

const SHAPES = ["cube", "torus", "pylon", "gift", "coin", "dome"];
let target = 0;
let current = 0;
let raf = 0;
let inView = true;
let dragging = false;
let dragStartX = 0;
let dragStartTarget = 0;
let dragMoved = 0;
let lastX = 0;
let lastT = 0;
let releaseVelocity = 0;
let reduced = false;

const activeWork = computed(() => works[activeIdx.value]!);

function wrapDist(d: number) {
  const n = works.length;
  let x = ((d % n) + n) % n;
  if (x > n / 2) x -= n;
  return x;
}

function render() {
  const stage = stageEl.value;
  if (!stage) return;
  const spacing = Math.min(430, stage.clientWidth * 0.36);
  const velocity = target - current;
  const bend = Math.max(-10, Math.min(10, velocity * -14));
  if (bendEl.value) {
    bendEl.value.style.transform = `rotateX(${bend.toFixed(2)}deg)`;
  }
  itemEls.value.forEach((el, i) => {
    const d = wrapDist(i - current);
    const ad = Math.abs(d);
    const x = d * spacing;
    const z = -ad * 260;
    const rotY = Math.max(-58, Math.min(58, -d * 34));
    const scale = 1 - Math.min(ad, 3) * 0.07;
    const opacity = Math.max(0, Math.min(1, 1 - Math.max(0, ad - 2.3) / 1.1));
    el.style.transform = `translate(-50%, -50%) translateX(${x.toFixed(1)}px) translateZ(${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    el.style.opacity = opacity.toFixed(3);
    el.style.zIndex = String(100 - Math.round(ad * 10));
    el.style.pointerEvents = opacity <= 0.05 ? "none" : "auto";
  });
}

function checkActive() {
  const idx = ((Math.round(current) % works.length) + works.length) % works.length;
  if (idx !== activeIdx.value) {
    activeIdx.value = idx;
    window.dispatchEvent(new CustomEvent("porto:particle", { detail: SHAPES[idx % SHAPES.length] }));
  }
}

function loop() {
  if (inView) {
    if (reduced) current = target;
    else current += (target - current) * 0.085;
    render();
    checkActive();
  }
  raf = requestAnimationFrame(loop);
}

function dismissHint() {
  hintVisible.value = false;
}

function onWheel(e: WheelEvent) {
  e.preventDefault();
  e.stopPropagation();
  dismissHint();
  const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
  target += Math.max(-1.1, Math.min(1.1, delta * 0.0016));
}

function onPointerDown(e: PointerEvent) {
  dragging = true;
  dragMoved = 0;
  dragStartX = e.clientX;
  lastX = e.clientX;
  lastT = performance.now();
  releaseVelocity = 0;
  dragStartTarget = target;
  try {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  } catch {
    /* synthetic/unavailable pointer — drag still tracked via window events */
  }
}

function onPointerMove(e: PointerEvent) {
  if (!dragging) return;
  const dx = e.clientX - dragStartX;
  dragMoved = Math.max(dragMoved, Math.abs(dx));
  target = dragStartTarget - dx / 260;
  const now = performance.now();
  const dt = Math.max(1, now - lastT);
  releaseVelocity = ((e.clientX - lastX) / dt) * 16.7;
  lastX = e.clientX;
  lastT = now;
}

function onPointerUp() {
  if (!dragging) return;
  dragging = false;
  dismissHint();
  target += -releaseVelocity * 0.012;
  releaseVelocity = 0;
}

function onClickCapture(e: MouseEvent) {
  if (dragMoved > 8) {
    e.preventDefault();
    e.stopPropagation();
    dragMoved = 0;
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "ArrowRight") {
    target += 1;
    dismissHint();
  } else if (e.key === "ArrowLeft") {
    target -= 1;
    dismissHint();
  } else {
    return;
  }
  e.preventDefault();
}

function step(dir: number) {
  target += dir;
  dismissHint();
}

onMounted(() => {
  reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = stageEl.value;
  if (!stage) return;
  stage.addEventListener("wheel", onWheel, { passive: false });
  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 },
  );
  io.observe(stage);
  window.dispatchEvent(new CustomEvent("porto:particle", { detail: SHAPES[0] }));
  raf = requestAnimationFrame(loop);
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf);
    io.disconnect();
    stage.removeEventListener("wheel", onWheel);
  });
});
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-[360px_1fr] lg:gap-0 lg:border lg:border-dashed lg:border-th-border">
    <!-- metadata panel -->
    <div
      class="order-2 border border-dashed border-th-border p-6 sm:p-8 lg:order-1 lg:border-0 lg:border-r lg:border-dashed lg:border-th-border"
      aria-live="polite"
    >
      <p class="font-bit text-sm text-th-text-3">
        {{ String(activeIdx + 1).padStart(2, "0") }} / {{ String(works.length).padStart(2, "0") }}
      </p>
      <h2 class="mt-8 text-4xl font-bold uppercase tracking-tight sm:text-5xl">
        {{ activeWork.title }}
      </h2>
      <div class="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Category</p>
          <p class="mt-1.5 text-th-text-2">{{ activeWork.category }}</p>
        </div>
        <div>
          <p class="text-[10px] uppercase tracking-[0.3em] text-th-text-3">Stack</p>
          <p class="mt-1.5 text-th-text-2">{{ activeWork.stack.join(" · ") }}</p>
        </div>
      </div>
      <p class="mt-6 leading-relaxed text-th-text-2">{{ activeWork.description }}</p>
      <a
        :href="`${site.github}/${activeWork.repo}`"
        target="_blank"
        rel="noopener"
        class="mt-8 inline-block text-[11px] uppercase tracking-[0.3em] text-th-accent"
      >
        <span class="underline-link">View work ↗</span>
      </a>
      <div class="mt-10 flex items-center gap-3">
        <button
          type="button"
          class="grid size-10 place-items-center border border-th-border-hard text-th-text-2 transition-colors hover:border-th-accent hover:text-th-accent"
          aria-label="Proyek sebelumnya"
          @click="step(-1)"
        >
          ←
        </button>
        <button
          type="button"
          class="grid size-10 place-items-center border border-th-border-hard text-th-text-2 transition-colors hover:border-th-accent hover:text-th-accent"
          aria-label="Proyek berikutnya"
          @click="step(1)"
        >
          →
        </button>
        <div class="ml-2 h-px flex-1 bg-th-border" aria-hidden="true">
          <div
            class="h-full bg-th-accent transition-all duration-500"
            :style="{ width: `${((activeIdx + 1) / works.length) * 100}%` }"
          />
        </div>
      </div>
    </div>

    <!-- 3D stage -->
    <div
      ref="stageEl"
      data-cursor="Drag"
      tabindex="0"
      role="application"
      aria-label="Carousel karya. Gunakan wheel, drag, atau tombol panah."
      class="relative order-1 h-[46vh] touch-none select-none overflow-hidden lg:order-2 lg:h-auto lg:min-h-[540px]"
      style="perspective: 1200px"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @clickcapture="onClickCapture"
      @keydown="onKeydown"
    >
      <div ref="bendEl" class="absolute inset-0" style="transform-style: preserve-3d">
        <a
          v-for="(work, i) in works"
          :key="work.slug"
          ref="itemEls"
          :href="`${site.github}/${work.repo}`"
          target="_blank"
          rel="noopener"
          class="absolute left-1/2 top-1/2 block aspect-[4/3] w-[min(74vw,620px)] will-change-transform"
          :aria-label="`${work.title} di GitHub`"
          tabindex="-1"
          @click="onClickCapture"
        >
          <span
            class="absolute inset-0 overflow-hidden shadow-2xl shadow-black/60"
            :style="{ background: work.gradient }"
          >
            <PosterImage
              :poster="work.poster"
              :alt="`Poster ${work.title}`"
              :gradient="work.gradient"
            />
            <span
              class="absolute inset-0 opacity-25"
              style="background-image: repeating-linear-gradient(to right, rgba(255,255,255,0.5) 0 1px, transparent 1px 72px), repeating-linear-gradient(to bottom, rgba(255,255,255,0.5) 0 1px, transparent 1px 72px)"
              aria-hidden="true"
            />
            <span class="absolute left-5 top-4 flex w-[calc(100%-2.5rem)] items-center justify-between text-[10px] uppercase tracking-[0.3em] text-white/75">
              <span>{{ work.category }}</span>
              <span>{{ String(i + 1).padStart(2, "0") }} / {{ String(works.length).padStart(2, "0") }}</span>
            </span>
            <span class="absolute bottom-14 left-5 text-[19vw] font-extrabold leading-none tracking-tight text-white drop-shadow-lg sm:text-7xl lg:text-8xl">
              {{ work.word }}
            </span>
            <span class="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-white/70">
              <span>{{ work.title }}</span>
              <span>{{ work.stack.slice(0, 2).join(" · ") }}</span>
            </span>
          </span>
        </a>
      </div>

      <div
        v-if="hintVisible"
        class="absolute bottom-4 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-th-border-hard bg-th-bg/85 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-th-text-2 backdrop-blur"
      >
        <span aria-hidden="true">→</span> Scroll, drag or click
        <button
          type="button"
          class="text-th-text-3 transition-colors hover:text-th-accent"
          aria-label="Tutup petunjuk carousel"
          @click.stop="dismissHint"
        >
          ×
        </button>
      </div>
    </div>
  </div>
</template>
