<script setup lang="ts">
import Lenis from "lenis";
import { useMenuOpen, useTerminalOpen } from "~/composables/useSiteUi";

const terminalOpen = useTerminalOpen();
const menuOpen = useMenuOpen();
const introDone = ref(false);
const route = useRoute();
let lenis: Lenis | undefined;

onMounted(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    lenis = new Lenis({ autoRaf: true, lerp: 0.09 });
  }
  // open terminal mode from cookie if previously enabled
  if (/(?:^|;\s*)terminal-mode=true/.test(document.cookie)) {
    terminalOpen.value = true;
  }
});

// central scroll lock: menu and terminal share it, so they cannot unlock each other
watch(
  [menuOpen, terminalOpen],
  ([menu, terminal]) => {
    if (import.meta.server) return;
    const locked = Boolean(menu || terminal);
    document.body.style.overflow = locked ? "hidden" : "";
    if (locked) lenis?.stop();
    else lenis?.start();
  },
  { immediate: true },
);

watch(terminalOpen, (v) => {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `terminal-mode=${v}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
});

watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    if (route.hash) {
      try {
        const id = decodeURIComponent(route.hash.slice(1));
        const target = id ? document.getElementById(id) : null;
        if (target) {
          if (lenis) lenis.scrollTo(target, { offset: -80 });
          else target.scrollIntoView();
          return;
        }
      } catch {
        /* invalid hash — fall through to top */
      }
    }
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  },
);

onBeforeUnmount(() => lenis?.destroy());
</script>

<template>
  <div class="relative min-h-svh bg-th-bg font-jakarta text-th-text">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:bg-th-accent focus:px-4 focus:py-2 focus:text-black"
    >
      Skip to content
    </a>
    <ParticleCanvas />
    <Preloader />
    <SiteHeader />
    <MenuOverlay />
    <TerminalOverlay />
    <IntroLoader v-if="!introDone" @done="introDone = true" />
    <PageTransition />
    <CursorChip />
    <ScrollRuler />
    <main id="main-content" tabindex="-1" class="relative z-[2] outline-none">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
