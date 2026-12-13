<script setup lang="ts">
defineProps<{ icon?: string; title: string; body?: string }>()
</script>

<template>
  <div class="flex h-full flex-col items-start justify-center gap-3 text-muted">
    <Icon v-if="icon" :name="icon" class="size-6" aria-hidden="true" />
    <p class="font-mono text-sm tracking-wide text-text uppercase">{{ title }}</p>
    <p v-if="body" class="text-sm">{{ body }}</p>
  </div>
</template>
