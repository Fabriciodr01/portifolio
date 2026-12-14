<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    to?: string
    href?: string
    variant?: 'primary' | 'secondary' | 'accent' | 'outline-inv'
    size?: 'sm' | 'md'
    external?: boolean
  }>(),
  { variant: 'secondary', size: 'md', to: undefined, href: undefined, external: false },
)
const NuxtLink = resolveComponent('NuxtLink')
const tag = computed(() => (props.to ? NuxtLink : props.href ? 'a' : 'button'))
const classes = computed(() => [
  'press inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-40',
  props.size === 'sm' ? 'h-10 px-4 text-sm' : 'h-12 px-6 text-[15px] sm:h-[52px] sm:px-[26px] sm:text-base',
  {
    primary: 'bg-btn text-btn-text hover:opacity-90',
    secondary: 'border border-border bg-surface text-text hover:border-soft',
    accent: 'bg-accent font-semibold text-accent-ink hover:brightness-105',
    'outline-inv': 'border border-inv-line text-inv-text hover:border-inv-muted',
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
