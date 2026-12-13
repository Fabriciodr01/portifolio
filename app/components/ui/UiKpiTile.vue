<script setup lang="ts">
defineProps<{ value: string; label: string }>()
</script>

<template>
  <div class="flex h-full flex-col gap-2 bg-surface p-5">
    <dt class="order-2 text-sm leading-snug text-muted">{{ label }}</dt>
    <dd class="order-1 text-2xl font-semibold tracking-tight text-accent tabular-nums md:text-3xl">
      {{ value }}
    </dd>
  </div>
</template>
