<script setup lang="ts">
withDefaults(defineProps<{ as?: string; variant?: 'solid' | 'outline' }>(), { as: 'div', variant: 'solid' })
</script>

<template>
  <component
    :is="as"
    class="rounded-md border p-6"
    :class="
      variant === 'solid' ? 'border-border bg-surface' : 'border-dashed border-border-strong bg-transparent'
    "
  >
    <slot />
  </component>
</template>
