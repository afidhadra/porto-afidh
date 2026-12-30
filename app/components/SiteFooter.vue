<script setup lang="ts">
import { site } from "~/data/content";

const year = new Date().getFullYear();
const route = useRoute();
const router = useRouter();

async function toTop(e: Event) {
  e.preventDefault();
  if (route.path !== "/") await router.push("/");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}
const nav = [
  { to: "/", label: "Home" },
  { to: "/works", label: "Works" },
  { to: "/blog", label: "Articles" },
  { to: "/lab", label: "Lab" },
  { to: "/demos", label: "Demos" },
];
</script>

<template>
  <footer id="contact" class="relative z-[2] border-t border-dashed border-th-border px-6 pb-10 pt-[12vh] lg:px-[5%]">
    <div class="mx-auto max-w-site">
      <p class="text-[11px] uppercase tracking-[0.35em] text-th-text-3">Got a project?</p>
      <a
        :href="site.github"
        target="_blank"
        rel="noopener"
        class="mt-4 block text-[13vw] font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl"
      >
        <RollText text="Let's work" />
        <span class="text-th-accent">*</span><br />
        <span class="underline-link">together</span>
      </a>

      <div class="mt-[10vh] grid grid-cols-2 gap-8 border-t border-dashed border-th-border pt-8 text-sm md:grid-cols-4">
        <nav aria-label="Footer">
          <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Navigate</h3>
          <ul class="mt-3 space-y-2">
            <li v-for="item in nav" :key="item.to">
              <NuxtLink :to="item.to" class="text-th-text-2 transition-colors hover:text-th-accent">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
        <div>
          <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Connect</h3>
          <ul class="mt-3 space-y-2">
            <li>
              <a :href="site.github" target="_blank" rel="noopener" class="text-th-text-2 transition-colors hover:text-th-accent">GitHub ↗</a>
            </li>
          </ul>
        </div>
        <div>
          <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Local time</h3>
          <p class="mt-3 text-th-text-2"><LocalTime /></p>
        </div>
        <div>
          <h3 class="text-[11px] uppercase tracking-[0.3em] text-th-text-3">Status</h3>
          <p class="mt-3 flex items-center gap-2 text-th-text-2">
            <span class="pulse-dot inline-block size-2 rounded-full bg-th-accent" aria-hidden="true" />
            {{ site.availability }}
          </p>
        </div>
      </div>

      <div class="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-th-border pt-6 text-xs text-th-text-3">
        <p>© {{ year }} {{ site.name }}. Dibangun dari nol — kode, aset, dan konten sendiri.</p>
        <a href="#" class="uppercase tracking-[0.25em] hover:text-th-accent" @click="toTop">
          Back to top ↑
        </a>
      </div>
    </div>
  </footer>
</template>
