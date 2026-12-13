<script setup lang="ts">
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import type { SkillsCollectionItem } from '@nuxt/content'

const props = defineProps<{ skills: SkillsCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()

const tab = ref('all')
const visibleGroups = computed(() =>
  tab.value === 'all' ? props.skills.groups : props.skills.groups.filter((g) => g.id === tab.value),
)
const tabs = computed(() => [
  { id: 'all', label: t('skills.all') },
  ...props.skills.groups.map((g) => ({ id: g.id, label: l.t(g.label) })),
])
</script>

<template>
  <section id="skills" aria-labelledby="skills-title" class="border-y border-border bg-surface">
    <div class="container-page py-20 md:py-28">
      <UiSectionHeader
        :index="sectionIndex('skills')"
        :total="SECTION_IDS.length"
        :label="t('nav.skills')"
        :title="t('sections.skills')"
        heading-id="skills-title"
      />
      <TabsRoot v-model="tab" class="md:grid md:grid-cols-12 md:gap-8">
        <TabsList
          :aria-label="t('skills.filterLabel')"
          class="relative mb-8 flex gap-1 overflow-x-auto border-b border-border md:col-span-3 md:mb-0 md:flex-col md:border-r md:border-b-0"
        >
          <TabsTrigger
            v-for="tb in tabs"
            :key="tb.id"
            :value="tb.id"
            class="shrink-0 px-3 py-2.5 text-left text-sm whitespace-nowrap text-muted transition-colors duration-150 hover:text-text data-[state=active]:text-accent"
          >
            {{ tb.label }}
          </TabsTrigger>
          <TabsIndicator
            class="absolute bottom-0 left-0 h-0.5 w-[var(--reka-tabs-indicator-size)] translate-x-[var(--reka-tabs-indicator-position)] bg-accent transition-transform duration-200 md:hidden"
          />
        </TabsList>
        <TabsContent
          v-for="tb in tabs"
          :key="tb.id"
          :value="tb.id"
          class="md:col-span-9 focus-visible:outline-offset-4"
        >
          <div class="divide-y divide-border rounded-md border border-border bg-bg">
            <div
              v-for="g in visibleGroups"
              :key="g.id"
              class="grid gap-3 p-5 sm:grid-cols-[200px_1fr] sm:items-start"
            >
              <h3 class="mono-label pt-1">{{ l.t(g.label) }}</h3>
              <ul class="flex flex-wrap gap-2">
                <li v-for="s in g.items" :key="s">
                  <UiChip size="md">{{ s }}</UiChip>
                </li>
              </ul>
            </div>
          </div>
        </TabsContent>
      </TabsRoot>
    </div>
  </section>
</template>
