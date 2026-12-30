<script setup lang="ts">
defineProps<{ poster?: string; alt: string; word?: string; gradient?: string; index?: number }>();

const loaded = ref(false);
</script>

<template>
  <span class="absolute inset-0 overflow-hidden">
    <span
      v-if="!poster"
      class="absolute inset-0"
      :style="{ background: gradient || 'linear-gradient(135deg, #171717, #262626)' }"
      aria-hidden="true"
    />
    <img
      v-if="poster"
      :src="poster"
      :alt="alt"
      loading="lazy"
      decoding="async"
      class="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
      :class="loaded ? 'opacity-100' : 'opacity-0'"
      @load="loaded = true"
      @error="loaded = true"
    />
    <span
      v-if="!loaded"
      class="absolute inset-0"
      :style="{ background: gradient || 'linear-gradient(135deg, #171717, #262626)' }"
      aria-hidden="true"
    />
    <span
      class="absolute inset-0 opacity-25"
      style="background-image: repeating-linear-gradient(to right, rgba(255,255,255,0.4) 0 1px, transparent 1px 72px), repeating-linear-gradient(to bottom, rgba(255,255,255,0.4) 0 1px, transparent 1px 72px)"
      aria-hidden="true"
    />
  </span>
</template>
