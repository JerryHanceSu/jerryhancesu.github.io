/** The GitHub Pages address. Set NEXT_PUBLIC_SITE_URL to use a custom domain. */
const githubPagesUrl = 'https://jerryhancesu.github.io'

export function getSiteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || githubPagesUrl)
}
