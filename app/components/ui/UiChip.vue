<script setup lang="ts">
withDefaults(defineProps<{ inverse?: boolean }>(), { inverse: false })
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-[11px] py-[5px] font-mono text-[12.5px] leading-tight"
    :class="inverse ? 'bg-inv-chip text-inv-text' : 'bg-chip text-chip-text'"
  >
    <slot />
  </span>
</template>
