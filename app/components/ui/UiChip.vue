<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'sm' })
</script>

<template>
  <span
    class="inline-flex items-center rounded-full border border-border bg-surface-2/60 font-mono text-muted transition-colors duration-200 hover:border-border-strong hover:text-text"
    :class="size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'"
  >
    <slot />
  </span>
</template>
