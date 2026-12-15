/** Page order = nav order = section numbering. */
export const SECTION_IDS = ['hero', 'projects', 'experience', 'skills', 'certificates', 'contact'] as const
export type SectionId = (typeof SECTION_IDS)[number]
export const sectionIndex = (id: SectionId) => SECTION_IDS.indexOf(id) + 1
