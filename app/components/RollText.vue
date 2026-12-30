<script setup lang="ts">
defineProps<{ text: string }>();
</script>

<template>
  <span class="relative">
    <span class="sr-only">{{ text }}</span>
    <span class="roll" aria-hidden="true">
      <span class="roll-inner" :data-text="text">{{ text }}</span>
    </span>
  </span>
</template>
