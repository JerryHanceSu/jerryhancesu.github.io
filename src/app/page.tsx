import { ArrowUpRight, Download, Mail } from 'lucide-react'
import { FeaturedPapers, PaperList } from '@/components/publication-list'
import { Section } from '@/components/section'
import { ThemeSwitch } from '@/components/theme-switch'
import {
  contributingPublications,
  education,
  experience,
  firstAuthorPublications,
  profile,
  type Person,
} from '@/data/profile'

const sections = [
  { id: 'about', title: 'About' },
  { id: 'publications', title: 'Publications' },
  { id: 'experience', title: 'Experience' },
  { id: 'education', title: 'Education' },
]

/** Renders **phrase** as emphasized text. */
function emphasize(text: string) {
  return text
    .split('**')
    .map((part, index) =>
      index % 2 ? <strong key={index}>{part}</strong> : part,
    )
}

function PersonLink({ person }: { person: Person }) {
  return (
    <a
      className="person-link"
      href={person.href}
      target="_blank"
      rel="noreferrer"
    >
      {person.name}
    </a>
  )
}

/** "A, B and C", with each name linked. */
function listOf(people: Person[]) {
  return people.map((person, index) => (
    <span key={person.name}>
      {index > 0 && (index === people.length - 1 ? ' and ' : ', ')}
      <PersonLink person={person} />
    </span>
  ))
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top">
            {profile.name}
          </a>
          <nav className="topnav" aria-label="Sections">
            {sections.map(({ id, title }) => (
              <a key={id} href={`#${id}`}>
                {title}
              </a>
            ))}
          </nav>
          <ThemeSwitch />
        </div>
      </header>

      <div className="shell" id="top">
        <section className="hero" aria-labelledby="name">
          <div className="hero-text enter">
            <p className="hero-field">
              <span className="hero-field-mark" aria-hidden="true" />
              <span className="hero-field-text">{profile.field}</span>
            </p>
            <h1 id="name">{profile.name}</h1>
            <p className="hero-meta">
              <span className="hero-title">{profile.title}</span>
              <span>{profile.affiliation}</span>
            </p>
            <ul className="hero-links" aria-label="Contact and profiles">
              <li>
                <a className="pill pill-primary" href={profile.cv} download>
                  CV
                  <Download size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a className="pill" href={`mailto:${profile.email}`}>
                  <Mail size={14} aria-hidden="true" />
                  {profile.email}
                </a>
              </li>
              <li>
                <a
                  className="pill"
                  href={profile.scholar}
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Scholar
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  className="pill"
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  className="pill"
                  href={profile.x}
                  target="_blank"
                  rel="noreferrer"
                >
                  X
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </section>

        <main className="enter" id="main">
          <Section id="about" index="01" title="About">
            <div className="about-copy">
              {profile.about.map((paragraph) => (
                <p key={paragraph}>{emphasize(paragraph)}</p>
              ))}
              <p className="advisors">
                I’m advised by <PersonLink person={profile.advisor} />, and have
                been fortunate to receive advice from {listOf(profile.mentors)}.
              </p>
            </div>
          </Section>

          <Section id="publications" index="02" title="Publications">
            <p className="subsection-label">First author</p>
            <FeaturedPapers publications={firstAuthorPublications} />
            <p className="subsection-label">Contributing author</p>
            <PaperList publications={contributingPublications} />
          </Section>

          <Section id="experience" index="03" title="Experience">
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

          <Section id="education" index="04" title="Education">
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
            © {new Date().getFullYear()} {profile.name}
          </p>
        </footer>
      </div>
    </>
  )
}
