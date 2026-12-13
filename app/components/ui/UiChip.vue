<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'sm' })
</script>

<template>
  <span
    class="inline-flex items-center rounded-sm border border-border bg-surface-2 font-mono text-muted"
    :class="size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm text-text'"
  >
    <slot />
  </span>
</template>
