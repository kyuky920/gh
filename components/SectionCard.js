export default function SectionCard({ eyebrow, title, description, actions, children }) {
  return (
    <section className="card">
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      {title ? <h2 className="section-title">{title}</h2> : null}
      {description ? <p className="muted">{description}</p> : null}
      {children}
      {actions ? <div className="btn-row">{actions}</div> : null}
    </section>
  )
}
