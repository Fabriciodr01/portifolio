<script setup lang="ts">
defineProps<{ title: string; headingId: string }>()
</script>

<template>
  <div class="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-10">
    <h2 :id="headingId" class="section-title">{{ title }}</h2>
    <slot name="aside" />
  </div>
</template>
