<script setup lang="ts">
const { data: profile } = await useProfile()
const { data } = await useAsyncData('page-content', async () => {
  const [experience, projects, education, certificates, skills] = await Promise.all([
    queryCollection('experience').first(),
    queryCollection('projects').first(),
    queryCollection('education').first(),
    queryCollection('certificates').all(),
    queryCollection('skills').first(),
  ])
  return { experience, projects, education, certificates, skills }
})

if (
  !profile.value ||
  !data.value?.experience ||
  !data.value.projects ||
  !data.value.education ||
  !data.value.skills
) {
  throw createError({ statusCode: 500, statusMessage: 'Content missing', fatal: true })
}

const site = useSiteConfig()
useSchemaPerson()

function useSchemaPerson() {
  const p = profile.value!
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: p.name,
          jobTitle: p.headline['en-US'],
          url: site.url,
          sameAs: [p.contact.linkedin, p.contact.github],
        }),
      },
    ],
  })
}
</script>

<template>
  <div v-if="profile && data">
    <SectionHero :profile="profile" />
    <SectionProjects :projects="data.projects!" />
    <SectionExperience :experience="data.experience!" />
    <SectionSkills
      :experience="data.experience!"
      :projects="data.projects!"
      :certificates="data.certificates"
      :skills="data.skills!"
    />
    <SectionCertificates
      :certificates="data.certificates"
      :education="data.education!"
      :languages="profile.languages"
    />
    <SectionContact :profile="profile" />
  </div>
</template>
