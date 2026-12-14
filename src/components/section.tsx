export function Section({
  id,
  index,
  title,
  children,
}: {
  id: string
  index: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="section" id={id} aria-labelledby={`${id}-heading`}>
      <h2 className="section-label" id={`${id}-heading`}>
        <span className="section-index" aria-hidden="true">
          {index}
        </span>
        {title}
      </h2>
      <div className="section-body">{children}</div>
    </section>
  )
}
