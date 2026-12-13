<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

const props = defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()

const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.profile.contact.email)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    window.location.href = `mailto:${props.profile.contact.email}`
  }
}
</script>

<template>
  <section
    id="contact"
    aria-labelledby="contact-title"
    class="relative overflow-hidden border-t border-border"
  >
    <div class="grid-bg absolute inset-0" aria-hidden="true" />
    <div class="glow top-1/3 left-1/2 h-[420px] w-[720px] -translate-x-1/2" aria-hidden="true" />

    <div class="container-page relative flex flex-col items-center py-28 text-center md:py-44">
      <h2 id="contact-title" v-reveal class="text-gradient max-w-4xl pb-1 text-5xl font-semibold md:text-7xl">
        {{ t('sections.contact') }}
      </h2>
      <p v-reveal="1" class="mt-6 max-w-xl text-lg text-muted">{{ t('contact.lead') }}</p>

      <div
        v-reveal="2"
        class="mt-12 flex w-full max-w-xl flex-col items-stretch gap-2 rounded-2xl border border-border bg-surface/80 p-2 shadow-soft backdrop-blur sm:flex-row sm:items-center"
      >
        <a
          :href="`mailto:${profile.contact.email}`"
          class="group flex min-w-0 flex-1 items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-surface-2"
        >
          <Icon name="lucide:mail" class="size-5 shrink-0 text-accent" aria-hidden="true" />
          <span class="truncate text-base font-medium text-text md:text-lg">{{ profile.contact.email }}</span>
        </a>
        <UiButton variant="primary" class="shrink-0" @click="copy">
          <Icon :name="copied ? 'lucide:check' : 'lucide:copy'" class="size-4" aria-hidden="true" />
          <span aria-live="polite">{{ copied ? t('contact.copied') : t('contact.copy') }}</span>
        </UiButton>
      </div>

      <div v-reveal="3" class="mt-6 flex flex-wrap justify-center gap-3">
        <UiButton :href="profile.contact.linkedin" external>
          <Icon name="lucide:linkedin" class="size-4" aria-hidden="true" />
          {{ t('contact.linkedin') }}
          <Icon
            name="lucide:arrow-up-right"
            class="size-3.5 text-muted transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
            aria-hidden="true"
          />
        </UiButton>
        <UiButton :href="profile.contact.github" external>
          <Icon name="lucide:github" class="size-4" aria-hidden="true" />
          {{ t('contact.github') }}
          <Icon
            name="lucide:arrow-up-right"
            class="size-3.5 text-muted transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
            aria-hidden="true"
          />
        </UiButton>
      </div>
    </div>
  </section>
</template>
