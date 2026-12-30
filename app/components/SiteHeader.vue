<script setup lang="ts">
import { routeLabel, toggleTheme, useMenuOpen, useTerminalOpen } from "~/composables/useSiteUi";

const route = useRoute();
const menuOpen = useMenuOpen();
const terminalOpen = useTerminalOpen();
const label = computed(() => routeLabel(route.path));

const isLight = ref(false);
onMounted(() => {
  const sync = () =>
    (isLight.value = document.documentElement.getAttribute("data-theme") === "light");
  sync();
  const obs = new MutationObserver(sync);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  onBeforeUnmount(() => obs.disconnect());
});
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-40 px-3 pt-4 sm:px-6 sm:pt-[5vh] lg:px-[5%]">
    <div
      class="mx-auto flex h-14 max-w-site items-center justify-between border border-dashed border-th-border-hard bg-th-bg/75 px-4 backdrop-blur-md sm:px-6"
    >
      <NuxtLink to="/" class="flex items-baseline gap-3" aria-label="Afidh Adra — home">
        <span class="font-bit text-lg tracking-[0.35em]">AFIDH</span>
        <span class="hidden text-[11px] uppercase tracking-[0.3em] text-th-text-3 sm:inline">
          / {{ label }}
        </span>
      </NuxtLink>

      <button
        type="button"
        class="hidden items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-th-text-2 transition-colors hover:text-th-accent md:flex"
        :aria-expanded="menuOpen"
        aria-controls="site-menu"
        @click="menuOpen = !menuOpen"
      >
        {{ menuOpen ? "Close ×" : "Menu =" }}
      </button>

      <div class="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Toggle theme"
          data-cursor="Try switching the theme"
          :aria-pressed="isLight"
          class="grid size-9 place-items-center border border-th-border-hard text-th-text-2 transition-colors hover:border-th-accent hover:text-th-accent"
          @click="toggleTheme"
        >
          <svg v-if="isLight" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Toggle terminal mode"
          class="grid size-9 place-items-center border border-th-border-hard font-bit text-sm text-th-text-2 transition-colors hover:border-th-accent hover:text-th-accent"
          @click="terminalOpen = true"
        >
          &gt;_
        </button>
        <NuxtLink
          to="/#contact"
          class="hidden items-center gap-2 border border-th-accent px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-th-accent transition-colors hover:bg-th-accent hover:text-black sm:flex"
        >
          Work with me <span aria-hidden="true">»</span>
        </NuxtLink>
        <button
          type="button"
          class="text-[11px] uppercase tracking-[0.3em] text-th-text-2 md:hidden"
          :aria-expanded="menuOpen"
          aria-controls="site-menu"
          @click="menuOpen = !menuOpen"
        >
          {{ menuOpen ? "Close ×" : "Menu =" }}
        </button>
      </div>
    </div>
  </header>
</template>
