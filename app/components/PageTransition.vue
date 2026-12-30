<script setup lang="ts">
import gsap from "gsap";

const layerA = ref<HTMLDivElement | null>(null);
const layerB = ref<HTMLDivElement | null>(null);
const router = useRouter();

let started = false;
let running = false;

function polygon(edge: number, trail: number) {
  const j = (v: number) => edge + v;
  return `polygon(${trail}% 0%, ${j(0)}% 0%, ${j(1.6)}% 13%, ${j(-1.2)}% 28%, ${j(2)}% 44%, ${j(-1)}% 60%, ${j(1.6)}% 76%, ${j(-0.6)}% 89%, ${j(0)}% 100%, ${trail}% 100%)`;
}

function transition(next: () => void) {
  if (!layerA.value || !layerB.value || running) {
    next();
    return;
  }
  running = true;
  const tl = gsap.timeline({
    onComplete: () => {
      running = false;
    },
  });
  tl.to(layerA.value, {
    clipPath: polygon(102, -2),
    duration: 0.5,
    ease: "power3.inOut",
  })
    .to(layerB.value, {
      clipPath: polygon(102, -2),
      duration: 0.5,
      ease: "power3.inOut",
      onComplete: () => next(),
    }, 0.08)
    .to(layerB.value, {
      clipPath: polygon(102, 104),
      duration: 0.6,
      ease: "power3.inOut",
    }, "+=0.05")
    .to(layerA.value, {
      clipPath: polygon(102, 104),
      duration: 0.6,
      ease: "power3.inOut",
    }, "<0.09");
}

onMounted(() => {
  if (!layerA.value || !layerB.value) return;
  gsap.set([layerA.value, layerB.value], { clipPath: polygon(-2, -2) });
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    started = true;
    return;
  }
  nextTick(() => {
    started = true;
  });
  const unregister = router.beforeEach((to, from) => {
    if (!started || reduced || to.path === from.path || to.hash) {
      return true;
    }
    return new Promise<boolean>((resolve) => transition(() => resolve(true)));
  });
  onBeforeUnmount(() => {
    unregister();
    gsap.killTweensOf([layerA.value, layerB.value]);
  });
});
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-[65]" aria-hidden="true">
    <div ref="layerA" class="absolute inset-0 bg-th-accent" />
    <div ref="layerB" class="absolute inset-0" style="background: var(--c-bg)" />
  </div>
</template>
