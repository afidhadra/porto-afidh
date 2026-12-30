<script setup lang="ts">
import { site } from "~/data/content";

const now = ref(new Date());
const mounted = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  mounted.value = true;
  timer = setInterval(() => (now.value = new Date()), 1000);
});
onBeforeUnmount(() => timer && clearInterval(timer));

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: site.tz,
});
const formatted = computed(() => (mounted.value ? timeFmt.format(now.value) : "--:--:--"));
</script>

<template>
  <span class="tabular-nums"
    >{{ site.location.toUpperCase() }} {{ formatted }} {{ site.tzLabel }}</span
  >
</template>
