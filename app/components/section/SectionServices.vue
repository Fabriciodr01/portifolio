<script setup lang="ts">
import type { ServicesCollectionItem } from '@nuxt/content'

defineProps<{ services: ServicesCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()
</script>

<template>
  <section id="services" aria-labelledby="services-title" class="container-page py-20 md:py-28">
    <UiSectionHeader
      :index="sectionIndex('services')"
      :total="SECTION_IDS.length"
      :label="t('nav.services')"
      :title="t('sections.services')"
      heading-id="services-title"
    />
    <ul class="grid gap-4 md:grid-cols-2">
      <li v-for="item in services.items" :key="item.icon" v-reveal>
        <UiCard class="flex h-full flex-col gap-4 transition-colors duration-200 hover:border-border-strong">
          <span class="inline-flex size-10 items-center justify-center rounded-sm bg-accent-soft text-accent">
            <Icon :name="item.icon" class="size-5" aria-hidden="true" />
          </span>
          <h3 class="text-xl font-semibold tracking-tight text-text">{{ l.t(item.title) }}</h3>
          <p class="text-muted">{{ l.t(item.body) }}</p>
          <ul v-if="item.tags.length" class="mt-auto flex flex-wrap gap-2 pt-2">
            <li v-for="tag in item.tags" :key="tag">
              <UiChip>{{ tag }}</UiChip>
            </li>
          </ul>
        </UiCard>
      </li>
    </ul>
  </section>
</template>
