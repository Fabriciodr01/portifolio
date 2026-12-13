<script setup lang="ts">
defineProps<{ title: string; headingId: string; lead?: string }>()
</script>

<template>
  <div v-reveal class="mb-12 max-w-3xl md:mb-16">
    <h2 :id="headingId" class="text-gradient text-4xl font-semibold md:text-6xl">{{ title }}</h2>
    <p v-if="lead" class="mt-4 text-lg text-muted">{{ lead }}</p>
  </div>
</template>
