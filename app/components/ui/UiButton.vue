<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    to?: string
    href?: string
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md'
    external?: boolean
  }>(),
  { variant: 'secondary', size: 'md', to: undefined, href: undefined, external: false },
)
const NuxtLink = resolveComponent('NuxtLink')
const tag = computed(() => (props.to ? NuxtLink : props.href ? 'a' : 'button'))
const classes = computed(() => [
  'inline-flex items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap transition-colors duration-150 disabled:opacity-50',
  props.size === 'sm' ? 'h-8 px-3 text-sm' : 'h-11 px-5 text-sm',
  {
    primary: 'bg-accent text-accent-contrast hover:opacity-90',
    secondary: 'border border-border-strong bg-surface text-text hover:border-accent hover:text-accent',
    ghost: 'text-muted hover:bg-surface-2 hover:text-text',
  }[props.variant],
])
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :type="!to && !href ? 'button' : undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :class="classes"
  >
    <slot />
  </component>
</template>
