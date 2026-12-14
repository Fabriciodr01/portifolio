<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'

type Item = ProjectsCollectionItem['items'][number]

const props = defineProps<{ item: Item; index: number }>()
const { t } = useI18n()
const l = useLocalized()

const inv = computed(() => props.item.featured)
const facts = computed(() =>
  [
    { key: 'problem', value: props.item.problem },
    { key: 'approach', value: props.item.approach },
    props.item.outcome ? { key: 'outcome', value: props.item.outcome } : null,
    props.item.progress ? { key: 'status', value: props.item.progress } : null,
  ].filter((f) => f !== null),
)
const solidBadge = computed(() => props.item.status !== 'in-progress')
const repoUrl = computed(() =>
  props.item.repo && !props.item.private ? `https://github.com/${props.item.repo}` : null,
)
</script>

<template>
  <article
    class="flex h-full flex-col overflow-hidden rounded-slide lg:flex-row"
    :class="inv ? 'bg-inv text-inv-text' : 'border border-border bg-surface text-text'"
  >
    <div
      class="relative aspect-[16/10] w-full shrink-0 overflow-hidden lg:aspect-auto lg:min-h-[440px] lg:w-1/2"
      :style="{ background: item.imageBg ?? '#1C1916' }"
    >
      <template v-if="item.image">
        <!-- contain: in the wide stacked panel (< lg) the image fills it; in the taller side-by-side
             panel (lg+) filling would crop a wide cover's title, so it is framed and inset over a softened copy of itself. -->
        <NuxtImg
          v-if="item.imageFit === 'contain'"
          :src="asset(item.image)"
          :alt="item.imageAlt ? l.t(item.imageAlt) : ''"
          width="800"
          height="450"
          :loading="index === 0 ? 'eager' : 'lazy'"
          class="absolute inset-0 size-full object-cover lg:hidden"
        />
        <!-- lg+ backdrop: the same cover filling the panel, softened so the framed copy reads first. -->
        <NuxtImg
          v-if="item.imageFit === 'contain'"
          :src="asset(item.image)"
          alt=""
          width="800"
          height="450"
          :loading="index === 0 ? 'eager' : 'lazy'"
          class="absolute inset-0 hidden size-full scale-110 object-cover blur-[14px] brightness-[0.6] lg:block"
          aria-hidden="true"
        />
        <div
          v-if="item.imageFit === 'contain'"
          class="absolute inset-0 hidden items-center justify-center p-8 lg:flex"
        >
          <NuxtImg
            :src="asset(item.image)"
            :alt="item.imageAlt ? l.t(item.imageAlt) : ''"
            width="800"
            height="450"
            :loading="index === 0 ? 'eager' : 'lazy'"
            class="h-auto max-h-full w-full rounded-2xl object-contain shadow-[0_18px_40px_-12px_rgb(0_0_0/0.45)]"
          />
        </div>
        <NuxtImg
          v-else
          :src="asset(item.image)"
          :alt="item.imageAlt ? l.t(item.imageAlt) : ''"
          width="800"
          height="500"
          :loading="index === 0 ? 'eager' : 'lazy'"
          class="absolute inset-0 size-full object-cover object-[center_40%]"
        />
      </template>
      <SectionProjectIllustration v-else />
    </div>

    <div class="flex min-w-0 flex-1 flex-col gap-4 p-6 sm:gap-[18px] sm:p-10">
      <div class="flex flex-wrap items-center gap-2">
        <span
          class="rounded-full px-3 py-1 text-[13px] font-medium sm:text-sm"
          :class="solidBadge ? 'bg-accent text-accent-ink' : 'border border-dashed border-soft text-muted'"
          >{{ t(`projects.${item.status}`) }}</span
        >
        <span class="font-mono text-[13px]" :class="inv ? 'text-inv-muted' : 'text-muted'">
          {{ l.t(item.category) }}<template v-if="item.private"> · {{ t('projects.private') }}</template>
        </span>
      </div>

      <h3 class="text-[28px] leading-tight font-semibold tracking-[-0.035em] sm:text-[40px]">
        {{ l.t(item.title) }}
      </h3>

      <dl class="grid gap-x-4 gap-y-1 text-base leading-[1.55] sm:grid-cols-[92px_minmax(0,1fr)] sm:gap-y-3">
        <template v-for="f in facts" :key="f.key">
          <dt class="text-sm sm:text-base" :class="inv ? 'text-inv-muted' : 'text-muted'">
            {{ t(`projects.${f.key}`) }}
          </dt>
          <dd class="mb-3 sm:mb-0">{{ l.t(f.value) }}</dd>
        </template>
      </dl>

      <ul class="flex flex-wrap gap-2" :aria-label="t('projects.stack')">
        <li v-for="s in item.stack" :key="s">
          <UiChip :inverse="inv">{{ s }}</UiChip>
        </li>
      </ul>

      <div class="mt-auto flex flex-wrap items-center gap-2.5 pt-1.5">
        <UiButton v-if="item.url" :href="item.url" external :variant="inv ? 'accent' : 'primary'" size="sm">
          {{ t('projects.visit') }} <span class="sr-only">{{ l.t(item.title) }}</span> ↗
        </UiButton>
        <UiButton
          v-if="repoUrl"
          :href="repoUrl"
          external
          size="sm"
          :variant="inv ? (item.url ? 'outline-inv' : 'accent') : 'secondary'"
        >
          <Icon name="lucide:github" class="size-4" aria-hidden="true" />
          {{ t('projects.repository') }}<span class="sr-only">: {{ l.t(item.title) }}</span> ↗
        </UiButton>
        <p v-if="item.private" class="text-[15px]" :class="inv ? 'text-inv-muted' : 'text-muted'">
          {{ t('projects.privateNote') }}
        </p>
      </div>
    </div>
  </article>
</template>
