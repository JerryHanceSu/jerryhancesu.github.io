import { ArrowUpRight, Award, FileText } from 'lucide-react'
import { PaperVisual } from '@/components/paper-visuals'
import { profile, type Publication } from '@/data/profile'

function Title({ publication }: { publication: Publication }) {
  return (
    <h3 className="paper-title">
      {publication.href ? (
        <a href={publication.href} target="_blank" rel="noreferrer">
          {publication.title}
          <ArrowUpRight className="inline-arrow" size={15} aria-hidden="true" />
        </a>
      ) : (
        publication.title
      )}
    </h3>
  )
}

/**
 * Lists every author in order, highlights the site owner and marks authors
 * who contributed equally with an asterisk.
 */
function Authors({ publication }: { publication: Publication }) {
  return (
    <p className="paper-authors">
      {publication.authors.map((author, index) => {
        const name = publication.equalContribution?.includes(author)
          ? `${author}*`
          : author
        return (
          <span key={`${author}-${index}`}>
            {index > 0 && ', '}
            {author === profile.authorName ? (
              <strong className="self">{name}</strong>
            ) : (
              name
            )}
          </span>
        )
      })}
    </p>
  )
}

/** First-author papers: a card with an illustration of the key idea. */
export function FeaturedPapers({
  publications,
}: {
  publications: Publication[]
}) {
  return (
    <>
      <ol className="paper-cards">
        {publications.map((publication) => (
          <li key={publication.id}>
            <article className="paper-card">
              {publication.visual && <PaperVisual name={publication.visual} />}
              <div className="paper-body">
                <Title publication={publication} />
                <Authors publication={publication} />
                {publication.summary && (
                  <p className="paper-summary">{publication.summary}</p>
                )}
                <div className="paper-meta">
                  <span className="paper-venue">
                    {[publication.venue, publication.year, publication.detail]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  {publication.award && (
                    <span className="award">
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
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>
      {publications.some((p) => p.equalContribution) && (
        <p className="paper-note">* Equal contribution</p>
      )}
    </>
  )
}

/** Contributing papers: a compact list with the year alongside. */
export function PaperList({ publications }: { publications: Publication[] }) {
  return (
    <ol className="paper-list">
      {publications.map((publication) => (
        <li key={publication.id}>
          <span className="paper-year">{publication.year}</span>
          <article>
            <Title publication={publication} />
            <Authors publication={publication} />
            <p className="paper-venue">
              {publication.venue}
              {publication.detail && ` ${publication.detail}`}
            </p>
          </article>
        </li>
      ))}
    </ol>
  )
}
