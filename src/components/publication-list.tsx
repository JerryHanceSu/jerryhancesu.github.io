import { ArrowUpRight, Award, FileText } from 'lucide-react'
import { profile, type Publication } from '@/data/profile'

function Title({ publication }: { publication: Publication }) {
  return (
    <h3 className="publication-title">
      {publication.href ? (
        <a href={publication.href} target="_blank" rel="noreferrer">
          {publication.title}
          <ArrowUpRight className="inline-arrow" size={16} aria-hidden="true" />
        </a>
      ) : (
        publication.title
      )}
    </h3>
  )
}

/** Lists every author in order and highlights the site owner. */
function Authors({ authors }: { authors: string[] }) {
  return (
    <p className="publication-authors">
      {authors.map((author, index) => (
        <span key={`${author}-${index}`}>
          {index > 0 && ', '}
          {author === profile.authorName ? (
            <strong className="self">{author}</strong>
          ) : (
            author
          )}
        </span>
      ))}
    </p>
  )
}

/** Title first; the venue follows in plain text. */
export function PublicationList({
  publications,
  compact = false,
}: {
  publications: Publication[]
  compact?: boolean
}) {
  return (
    <ol className={compact ? 'publication-list compact' : 'publication-list'}>
      {publications.map((publication) => (
        <li key={publication.id}>
          <article>
            <Title publication={publication} />
            <Authors authors={publication.authors} />
            {publication.summary && (
              <p className="publication-summary">{publication.summary}</p>
            )}
            {compact ? (
              <p className="publication-venue">
                {publication.venue} {publication.detail} ({publication.year})
              </p>
            ) : (
              <p className="publication-venue">
                <span>{publication.venue}</span>
                <span className="meta-item">{publication.year}</span>
                {publication.detail && (
                  <span className="meta-item">{publication.detail}</span>
                )}
                {publication.award && (
                  <span className="award-badge">
                    <Award size={13} aria-hidden="true" />
                    {publication.award}
                  </span>
                )}
                {publication.pdf && (
                  <a
                    className="pdf-link"
                    href={publication.pdf}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText size={13} aria-hidden="true" />
                    PDF
                  </a>
                )}
              </p>
            )}
          </article>
        </li>
      ))}
    </ol>
  )
}
