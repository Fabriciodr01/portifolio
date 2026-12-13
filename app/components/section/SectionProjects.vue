<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'

defineProps<{ projects: ProjectsCollectionItem }>()
const { t } = useI18n()
</script>

<template>
  <section id="projects" aria-labelledby="projects-title" class="container-page py-24 md:py-36">
    <UiSectionHeader :title="t('sections.projects')" heading-id="projects-title" />
    <UiCarousel
      v-reveal
      :items="projects.items.slice(0, 3)"
      :label="t('nav.projects')"
      :item-key="(p) => p.slug"
    >
      <template #default="{ item, index }">
        <SectionProjectCard :item="item" :index="index" />
      </template>
    </UiCarousel>
  </section>
</template>
