<script setup lang="ts">
const chipEl = ref<HTMLDivElement | null>(null);
const label = ref("");
const shown = ref(false);

let raf = 0;
let tx = -100, ty = -100, x = -100, y = -100;
let enabled = false;
let scrollTimer: ReturnType<typeof setTimeout> | undefined;

function onPointerMove(e: PointerEvent) {
  tx = e.clientX;
  ty = e.clientY;
  const target = e.target as Element | null;
  const labelled = target?.closest?.("[data-cursor]");
  label.value = labelled?.getAttribute("data-cursor") ?? "";
  shown.value = label.value.length > 0 && !scrollTimer;
}

function onScroll() {
  shown.value = false;
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    if (label.value) shown.value = true;
  }, 180);
}

function onPointerOut(e: PointerEvent) {
  if (!e.relatedTarget) shown.value = false;
}

function loop() {
  x += (tx - x) * 0.2;
  y += (ty - y) * 0.2;
  if (chipEl.value) {
    chipEl.value.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -190%)`;
  }
  raf = requestAnimationFrame(loop);
}

onMounted(() => {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  enabled = true;
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointerout", onPointerOut);
  raf = requestAnimationFrame(loop);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  clearTimeout(scrollTimer);
  if (!enabled) return;
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("pointerout", onPointerOut);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="shown && label"
      ref="chipEl"
      class="pointer-events-none fixed left-0 top-0 z-[999] select-none"
      aria-hidden="true"
    >
      <span
        class="flex h-[29px] items-center whitespace-nowrap bg-th-accent px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-black"
      >
        {{ label }}
      </span>
    </div>
  </Teleport>
</template>
