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
  <UiCard v-if="live" as="article" interactive class="group flex h-full flex-col gap-5 !p-7">
    <div class="flex items-center justify-between gap-3">
      <span
        class="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface-2 text-accent transition-transform duration-300 ease-out-expo group-hover:scale-105"
      >
        <Icon name="lucide:folder-git-2" class="size-5" aria-hidden="true" />
      </span>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 font-mono text-[11px] text-success"
      >
        <span class="pulse-dot size-1.5 rounded-full bg-success" aria-hidden="true" />{{ t('projects.live') }}
      </span>
    </div>

    <div>
      <h3 class="text-xl font-semibold text-text">
        <a
          :href="repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {{ live.title }}
        </a>
      </h3>
      <p class="mt-2 text-muted">{{ l.t(live.summary) }}</p>
    </div>

    <ul class="space-y-2 text-sm text-text/90">
      <li v-for="(h, i) in l.tl(live.highlights)" :key="i" class="flex gap-2.5">
        <Icon name="lucide:check" class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <span>{{ h }}</span>
      </li>
    </ul>

    <ul class="flex flex-wrap gap-1.5">
      <li v-for="s in live.stack" :key="s">
        <UiChip>{{ s }}</UiChip>
      </li>
    </ul>

    <div class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
      <dl v-if="stats" class="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
        <div class="flex items-center gap-1.5">
          <dt><Icon name="lucide:star" class="size-3.5" /><span class="sr-only">GitHub stars</span></dt>
          <dd>{{ stats.stars }}</dd>
        </div>
        <div v-if="stats.language" class="flex items-center gap-1.5">
          <dt>
            <Icon name="lucide:code" class="size-3.5" /><span class="sr-only">{{
              t('projects.language')
            }}</span>
          </dt>
          <dd>{{ stats.language }}</dd>
        </div>
        <div class="flex items-center gap-1.5">
          <dt>
            <Icon name="lucide:git-commit-horizontal" class="size-3.5" /><span class="sr-only">{{
              t('projects.lastPushLabel')
            }}</span>
          </dt>
          <dd>{{ l.date(stats.pushedAt) }}</dd>
        </div>
      </dl>
      <span class="inline-flex items-center gap-1.5 text-sm font-medium text-accent" aria-hidden="true">
        <Icon name="lucide:github" class="size-4" />
        {{ t('projects.viewRepo') }}
        <Icon
          name="lucide:arrow-up-right"
          class="size-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </span>
    </div>
  </UiCard>

  <UiCard
    v-else
    as="article"
    variant="outline"
    class="planned flex h-full min-h-[22rem] flex-col items-center justify-center gap-4 overflow-hidden text-center"
  >
    <span
      class="inline-flex size-12 items-center justify-center rounded-2xl border border-dashed border-border-strong text-muted"
    >
      <Icon name="lucide:sparkles" class="size-5" aria-hidden="true" />
    </span>
    <p class="font-mono text-xs tracking-wide text-text uppercase">{{ t('projects.planned') }}</p>
    <p class="max-w-[24ch] text-sm text-muted">{{ t('projects.plannedBody') }}</p>
  </UiCard>
</template>

<style scoped>
/* Slow diagonal sheen on "coming soon" slots. */
.planned::after {
  content: '';
  position: absolute;
  inset: -50%;
  background: linear-gradient(115deg, transparent 45%, var(--spotlight) 50%, transparent 55%);
  animation: sheen 6s var(--ease-out) infinite;
  pointer-events: none;
}
@keyframes sheen {
  0%,
  40% {
    transform: translateX(-60%);
  }
  100% {
    transform: translateX(60%);
  }
}
</style>
