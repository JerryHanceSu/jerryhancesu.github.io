export function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="section" id={id} aria-labelledby={`${id}-heading`}>
      <h2 className="section-label" id={`${id}-heading`}>
        {title}
      </h2>
      <div>{children}</div>
    </section>
  )
}
