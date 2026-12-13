export interface RepoStats {
  stars: number
  language: string | null
  pushedAt: string
  url: string
}

/**
 * Repo stats fetched at build time through the prerendered /api/github route.
 * Resolves to null when GitHub is unreachable, so the card just hides the stats.
 */
export function useGithubRepo(repo: string) {
  const key = repo.replace('/', '__')
  return useAsyncData(`gh-${key}`, () => $fetch<RepoStats | null>(`/api/github/${key}`).catch(() => null), {
    default: () => null,
  })
}
