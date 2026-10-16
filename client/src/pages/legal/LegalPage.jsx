export default function LegalPage({ title, updated, intro, sections }) {
  return (
    <main className="review-page legal-page">
      <section className="panel">
        <h1>{title}</h1>
        <p className="fine">Last updated {updated}</p>
        {intro}
        {sections.map(({ heading, body }, i) => (
          <section className="legal-section" key={heading}>
            <h2>{i + 1}. {heading}</h2>
            {body}
          </section>
        ))}
      </section>
    </main>
  );
}
