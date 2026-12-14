import { ArrowUpRight, Download, Mail } from 'lucide-react'
import { PublicationList } from '@/components/publication-list'
import { Section } from '@/components/section'
import { ThemeSwitch } from '@/components/theme-switch'
import {
  contributingPublications,
  education,
  experience,
  firstAuthorPublications,
  profile,
} from '@/data/profile'

/** Renders **phrase** as emphasized text. */
function emphasize(text: string) {
  return text
    .split('**')
    .map((part, index) =>
      index % 2 ? <strong key={index}>{part}</strong> : part,
    )
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-shell" id="top">
        <header className="hero enter">
          <p className="eyebrow hero-field">{profile.field}</p>
          <h1>{profile.name}</h1>
          <p className="hero-meta">
            <span className="hero-title">{profile.title}</span>
            <span className="divider" aria-hidden="true">
              /
            </span>
            <span>{profile.affiliation}</span>
          </p>
          <ul className="hero-links" aria-label="Contact and profiles">
            <li>
              <a href={`mailto:${profile.email}`}>
                <Mail size={15} aria-hidden="true" />
                {profile.email}
              </a>
            </li>
            <li>
              <a href={profile.scholar} target="_blank" rel="noreferrer">
                Google Scholar
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={profile.cv} download>
                CV
                <Download size={14} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </header>

        <main className="enter" id="main">
          <Section id="about" title="About">
            <div className="about-copy">
              {profile.about.map((paragraph) => (
                <p key={paragraph}>{emphasize(paragraph)}</p>
              ))}
            </div>
          </Section>

          <Section id="publications" title="Publications">
            <p className="subsection-label">First author</p>
            <PublicationList publications={firstAuthorPublications} />
            <p className="subsection-label contributing">Contributing author</p>
            <PublicationList publications={contributingPublications} compact />
          </Section>

          <Section id="experience" title="Experience">
            <ul className="rows">
              {experience.map((entry) => (
                <li className="row" key={entry.organization}>
                  <div>
                    <h3 className="row-title">{entry.organization}</h3>
                    <p className="row-sub">{entry.role}</p>
                  </div>
                  <span className="row-date">{entry.period}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="education" title="Education">
            <ul className="rows">
              {education.map((entry) => (
                <li key={entry.institution}>
                  <h3 className="row-title">{entry.institution}</h3>
                  <ul className="degree-list">
                    {entry.degrees.map((degree) => (
                      <li className="row" key={degree.name}>
                        <p className="row-sub">{degree.name}</p>
                        <span className="row-date">{degree.period}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Section>
        </main>

        <footer className="site-footer">
          <p>
            © {new Date().getFullYear()} {profile.shortName}
          </p>
          <ThemeSwitch />
        </footer>
      </div>
    </>
  )
}
