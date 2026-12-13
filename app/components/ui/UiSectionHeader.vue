<script setup lang="ts">
defineProps<{ index: number; total: number; label: string; title: string; headingId: string }>()
const pad = (n: number) => String(n).padStart(2, '0')
</script>

<template>
  <header class="mb-10 grid gap-3 md:mb-14 md:grid-cols-12">
    <p class="mono-label md:col-span-3 md:pt-3" aria-hidden="true">
      [ {{ pad(index) }} / {{ pad(total) }} ] · {{ label }}
    </p>
    <h2 :id="headingId" class="text-3xl font-semibold tracking-tight text-text md:col-span-9 md:text-5xl">
      {{ title }}
    </h2>
  </header>
</template>
