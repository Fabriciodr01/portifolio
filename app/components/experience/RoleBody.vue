<script setup lang="ts">
import type { ExperienceCollectionItem } from '@nuxt/content'

defineProps<{ role: ExperienceCollectionItem['companies'][number]['roles'][number] }>()
const { t } = useI18n()
const l = useLocalized()
</script>

<template>
  <ul class="space-y-1.5 pl-[18px] text-base leading-relaxed marker:text-soft" style="list-style: disc">
    <li v-for="(h, i) in l.tl(role.highlights)" :key="i">{{ h }}</li>
  </ul>
  <ul v-if="role.stack.length" class="mt-3.5 flex flex-wrap gap-2" :aria-label="t('projects.stack')">
    <li v-for="s in role.stack" :key="s">
      <UiChip>{{ s }}</UiChip>
    </li>
  </ul>
</template>
