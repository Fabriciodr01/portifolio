<script setup lang="ts">
const { t } = useI18n()
const { data: profile } = await useProfile()
const buildDate = useRuntimeConfig().public.buildDate as string
const year = new Date(buildDate).getUTCFullYear()
</script>

<template>
  <footer class="container-page">
    <p class="border-t border-border pt-6 pb-10 text-center text-[15px] text-muted">
      © {{ year }} {{ profile?.name }} · {{ t('footer.builtWith') }}
    </p>
  </footer>
</template>
