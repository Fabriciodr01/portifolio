<script setup lang="ts">
const { data: profile } = await useProfile()
const { data } = await useAsyncData('page-content', async () => {
  const [services, experience, projects, skills, education, certificates] = await Promise.all([
    queryCollection('services').first(),
    queryCollection('experience').first(),
    queryCollection('projects').first(),
    queryCollection('skills').first(),
    queryCollection('education').first(),
    queryCollection('certificates').all(),
  ])
  return { services, experience, projects, skills, education, certificates }
})

if (
  !profile.value ||
  !data.value?.services ||
  !data.value.experience ||
  !data.value.projects ||
  !data.value.skills ||
  !data.value.education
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
    <SectionServices :services="data.services!" />
    <SectionExperience :experience="data.experience!" />
    <SectionProjects :projects="data.projects!" />
    <SectionSkills :skills="data.skills!" />
    <SectionCertificates
      :certificates="data.certificates"
      :education="data.education!"
      :languages="profile.languages"
    />
    <SectionContact :profile="profile" />
  </div>
</template>
