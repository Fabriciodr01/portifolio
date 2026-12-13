<script setup lang="ts">
withDefaults(defineProps<{ as?: string; variant?: 'solid' | 'outline'; interactive?: boolean }>(), {
  as: 'div',
  variant: 'solid',
  interactive: false,
})
</script>

<template>
  <component
    :is="as"
    v-spotlight
    class="card p-6"
    :class="[variant === 'outline' && 'border-dashed bg-transparent', interactive && 'card-interactive']"
  >
    <slot />
  </component>
</template>
