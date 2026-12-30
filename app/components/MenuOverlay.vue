<script setup lang="ts">
import { site } from "~/data/content";
import { trapTab, useMenuOpen } from "~/composables/useSiteUi";

const open = useMenuOpen();
const route = useRoute();
const links = [
  { to: "/", label: "Home" },
  { to: "/works", label: "Works" },
  { to: "/blog", label: "Articles" },
  { to: "/lab", label: "Lab" },
  { to: "/demos", label: "Demos" },
];

const dialogEl = ref<HTMLElement | null>(null);
let returnFocusEl: HTMLElement | null = null;

watch(open, (v) => {
  if (v) {
    returnFocusEl =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    nextTick(() => dialogEl.value?.querySelector<HTMLElement>("a, button")?.focus());
  } else {
    returnFocusEl?.focus();
  }
});

onMounted(() => {
  const handler = (e: KeyboardEvent) => {
    if (!open.value) return;
    if (e.key === "Escape") {
      open.value = false;
      return;
    }
    trapTab(e, dialogEl.value);
  };
  window.addEventListener("keydown", handler);
  onBeforeUnmount(() => window.removeEventListener("keydown", handler));
});
watch(
  () => route.path,
  () => (open.value = false),
);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      id="site-menu"
      ref="dialogEl"
      class="fixed inset-0 z-50 flex flex-col bg-th-bg/97 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
    >
      <div class="mx-auto grid w-full max-w-site flex-1 grid-cols-1 content-center gap-0 px-6 lg:grid-cols-[1.6fr_1fr] lg:px-[5%]">
        <nav aria-label="Primary">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="group flex items-center justify-between border-t border-dashed border-th-border py-3 text-5xl font-semibold tracking-tight transition-colors last:border-b sm:text-6xl lg:text-7xl"
            :class="route.path === link.to ? 'text-th-text-3' : 'text-th-text hover:text-th-accent'"
            :aria-current="route.path === link.to ? 'page' : undefined"
            @click="open = false"
          >
            <span>{{ link.label }}<span v-if="route.path === link.to" class="text-th-accent">*</span></span>
            <span aria-hidden="true" class="text-2xl text-th-text-3 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-th-accent">↗</span>
          </NuxtLink>
        </nav>
        <aside class="mt-8 grid grid-cols-2 gap-6 text-sm lg:mt-0 lg:border-l lg:border-dashed lg:border-th-border lg:pl-10">
          <div>
            <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Contact</h3>
            <a :href="site.github" target="_blank" rel="noopener" class="mt-2 block hover:text-th-accent">
              GitHub ↗
            </a>
          </div>
          <div>
            <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Location</h3>
            <p class="mt-2"><LocalTime /></p>
          </div>
          <div>
            <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Status</h3>
            <p class="mt-2 flex items-center gap-2">
              <span class="pulse-dot inline-block size-2 rounded-full bg-th-accent" aria-hidden="true" />
              {{ site.availability }}, working globally
            </p>
          </div>
          <div>
            <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Bio</h3>
            <p class="mt-2 text-th-text-2">{{ site.bioLines[0] }}</p>
          </div>
        </aside>
      </div>
      <button
        type="button"
        class="absolute right-6 top-6 text-[11px] uppercase tracking-[0.3em] text-th-text-2 hover:text-th-accent lg:right-[5%]"
        @click="open = false"
      >
        Close ×
      </button>
    </div>
  </Teleport>
</template>
