import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="site-shell not-found">
      <p className="eyebrow">404</p>
      <h1>Page not found.</h1>
      <p>The page you’re looking for isn’t here.</p>
      <Link href="/">Back to Jerry’s website</Link>
    </main>
  )
}
