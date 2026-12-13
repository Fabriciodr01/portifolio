<script setup lang="ts">
const colorMode = useColorMode()
const { t } = useI18n()

const order = ['system', 'light', 'dark'] as const
type Mode = (typeof order)[number]
const icons: Record<Mode, string> = { system: 'lucide:monitor', light: 'lucide:sun', dark: 'lucide:moon' }

const current = computed<Mode>(() =>
  order.includes(colorMode.preference as Mode) ? (colorMode.preference as Mode) : 'system',
)
const next = computed<Mode>(() => order[(order.indexOf(current.value) + 1) % order.length]!)

function cycle() {
  colorMode.preference = next.value
}
</script>

<template>
  <ClientOnly>
    <button
      type="button"
      class="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-text"
      :aria-label="`${t('theme.label')}: ${t(`theme.${current}`)}`"
      :title="`${t('theme.label')}: ${t(`theme.${current}`)}`"
      @click="cycle"
    >
      <Icon :name="icons[current]" class="size-[18px]" aria-hidden="true" />
    </button>
    <template #fallback>
      <span class="inline-block size-9" aria-hidden="true" />
    </template>
  </ClientOnly>
</template>
