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
  'group/btn relative inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap select-none',
  'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out-expo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
  props.size === 'sm' ? 'h-9 px-3.5 text-sm' : 'h-11 px-5 text-sm',
  {
    primary:
      'bg-accent text-accent-contrast shadow-[0_0_0_1px_var(--accent),0_8px_24px_-8px_var(--glow)] hover:shadow-[0_0_0_1px_var(--accent),0_10px_32px_-6px_var(--glow)] hover:brightness-110',
    secondary: 'border border-border bg-surface text-text hover:border-border-strong hover:bg-surface-2',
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
