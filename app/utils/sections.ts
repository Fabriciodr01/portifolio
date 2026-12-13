/** Page order = nav order = section numbering. */
export const SECTION_IDS = [
  'hero',
  'services',
  'experience',
  'projects',
  'skills',
  'certificates',
  'contact',
] as const
export type SectionId = (typeof SECTION_IDS)[number]
export const sectionIndex = (id: SectionId) => SECTION_IDS.indexOf(id) + 1
