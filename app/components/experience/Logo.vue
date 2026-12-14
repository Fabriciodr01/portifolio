<script setup lang="ts">
import type { ExperienceCollectionItem } from '@nuxt/content'

defineProps<{ company: ExperienceCollectionItem['companies'][number] }>()
</script>

<template>
  <div
    class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-border sm:size-14"
    :style="{ background: company.logoBg ?? 'var(--chip)' }"
  >
    <NuxtImg
      v-if="company.logo"
      :src="asset(company.logo)"
      :alt="`${company.company} logo`"
      width="56"
      height="56"
      loading="lazy"
      class="size-[78%] object-contain"
    />
    <span v-else class="text-lg font-semibold" aria-hidden="true">{{ company.company[0] }}</span>
  </div>
</template>
