import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="shell not-found">
      <p className="subsection-label">404</p>
      <h1>Page not found.</h1>
      <p>The page you’re looking for isn’t here.</p>
      <Link className="pill" href="/">
        Back to Jerry’s website
      </Link>
    </main>
  )
}
