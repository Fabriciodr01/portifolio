interface GithubRepoResponse {
  stargazers_count: number
  language: string | null
  pushed_at: string
  html_url: string
}

/** GET /api/github/{owner}__{repo} → trimmed stats, or null if GitHub fails. Called only at build time. */
export default defineEventHandler(async (event) => {
  const param = getRouterParam(event, 'repo') ?? ''
  const [owner, name] = param.split('__')
  if (!owner || !name || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(name)) return null

  const { githubToken } = useRuntimeConfig(event)
  try {
    const data = await $fetch<GithubRepoResponse>(`https://api.github.com/repos/${owner}/${name}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'portfolio-build',
        ...(githubToken ? { Authorization: `Bearer ${githubToken}` } : {}),
      },
      timeout: 8000,
    })
    return {
      stars: data.stargazers_count,
      language: data.language,
      pushedAt: data.pushed_at,
      url: data.html_url,
    }
  } catch (err) {
    console.warn(`[github] ${owner}/${name}: ${(err as Error).message} — stats hidden`)
    return null
  }
})
