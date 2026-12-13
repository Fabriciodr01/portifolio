<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'

type Item = ProjectsCollectionItem['items'][number]
type LiveItem = Extract<Item, { status: 'live' }>

const props = defineProps<{ item: Item; index: number }>()
const { t } = useI18n()
const l = useLocalized()

const live = computed(() => (props.item.status === 'live' ? (props.item as LiveItem) : null))
const { data: stats } = live.value ? await useGithubRepo(live.value.repo) : { data: ref(null) }
const repoUrl = computed(() =>
  live.value ? (stats.value?.url ?? `https://github.com/${live.value.repo}`) : '',
)
</script>

<template>
  <UiCard v-if="live" as="article" class="flex h-full flex-col gap-4">
    <div class="flex items-center justify-between gap-3">
      <span class="mono-label">{{ String(index + 1).padStart(2, '0') }}</span>
      <span class="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
        <span class="size-1.5 rounded-full bg-accent" aria-hidden="true" />{{ t('projects.live') }}
      </span>
    </div>
    <h3 class="text-xl font-semibold tracking-tight text-text">{{ live.title }}</h3>
    <p class="text-muted">{{ l.t(live.summary) }}</p>
    <ul class="space-y-1.5 text-sm text-text">
      <li v-for="(h, i) in l.tl(live.highlights)" :key="i" class="flex gap-2.5">
        <Icon name="lucide:check" class="mt-1 size-3.5 shrink-0 text-accent" aria-hidden="true" />
        <span>{{ h }}</span>
      </li>
    </ul>
    <ul class="flex flex-wrap gap-1.5">
      <li v-for="s in live.stack" :key="s">
        <UiChip>{{ s }}</UiChip>
      </li>
    </ul>
    <div class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
      <dl v-if="stats" class="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
        <div class="flex items-center gap-1">
          <dt><Icon name="lucide:star" class="size-3.5" /><span class="sr-only">GitHub stars</span></dt>
          <dd>{{ t('projects.stars', { n: stats.stars }, stats.stars) }}</dd>
        </div>
        <div v-if="stats.language" class="flex items-center gap-1">
          <dt>
            <Icon name="lucide:code" class="size-3.5" /><span class="sr-only">{{
              t('projects.language')
            }}</span>
          </dt>
          <dd>{{ stats.language }}</dd>
        </div>
        <div class="flex items-center gap-1">
          <dt>
            <Icon name="lucide:git-commit-horizontal" class="size-3.5" /><span class="sr-only">push</span>
          </dt>
          <dd>{{ t('projects.lastPush', { date: l.date(stats.pushedAt) }) }}</dd>
        </div>
      </dl>
      <a
        :href="repoUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="link inline-flex items-center gap-1.5 text-sm font-medium"
      >
        <Icon name="lucide:github" class="size-4" aria-hidden="true" />
        {{ t('projects.viewRepo') }}<span class="sr-only">: {{ live.title }}</span>
      </a>
    </div>
  </UiCard>

  <UiCard v-else as="article" variant="outline" class="flex h-full min-h-72 flex-col">
    <span class="mono-label">{{ String(index + 1).padStart(2, '0') }}</span>
    <UiEmptyState
      icon="lucide:hammer"
      :title="t('projects.planned')"
      :body="t('projects.plannedBody')"
      class="mt-auto"
    />
  </UiCard>
</template>
