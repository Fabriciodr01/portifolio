<script setup lang="ts">
defineProps<{ title: string; meta?: string; current?: boolean }>()
</script>

<template>
  <li class="relative pb-12 pl-8 last:pb-0 md:pl-10">
    <span
      class="absolute top-2 -left-[5px] size-[9px] rounded-full border-2"
      :class="current ? 'border-accent bg-accent' : 'border-border-strong bg-bg'"
      aria-hidden="true"
    />
    <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 class="text-xl font-semibold tracking-tight text-text">{{ title }}</h3>
      <p v-if="meta" class="font-mono text-xs text-muted">{{ meta }}</p>
    </div>
    <slot />
  </li>
</template>
