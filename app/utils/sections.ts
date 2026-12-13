/** Page order = nav order. */
export const SECTION_IDS = ['hero', 'experience', 'projects', 'certificates', 'contact'] as const
export type SectionId = (typeof SECTION_IDS)[number]
