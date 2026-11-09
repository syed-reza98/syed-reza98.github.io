import { PROFILE, SECTORS, METRICS, REPOSITORIES } from '../../data/portfolioData';

export default function ScreenReaderOverlay() {
  return (
    <div className="sr-only-seo" aria-label="Accessible Semantic Portfolio Overview">
      <header>
        <h1>{PROFILE.name} — {PROFILE.role}</h1>
        <p>{PROFILE.title} in {PROFILE.location} ({PROFILE.coordinates})</p>
        <p>{PROFILE.bio}</p>
        <nav aria-label="Primary Sectors">
          <ul>
            {SECTORS.map(s => (
              <li key={s.id}><a href={`#sector-${s.id}`}>{s.name}</a></li>
            ))}
          </ul>
        </nav>
      </header>

      <main>
        <section id="metrics" aria-label="Portfolio Metrics">
          <h2>Key Engineering Metrics</h2>
          <ul>
            {METRICS.map((m, i) => (
              <li key={i}>{m.label}: {m.value} {m.suffix}</li>
            ))}
          </ul>
        </section>

        {SECTORS.map(s => (
          <article key={s.id} id={`sector-${s.id}`}>
            <h2>{s.name}</h2>
            <p>{s.tagline}</p>
            <p>{s.description}</p>
            <p>{s.stats}</p>
          </article>
        ))}

        <section id="repositories-archive" aria-label="110 Audited Repositories Matrix">
          <h2>Complete Repository Archive (110 Audited Systems)</h2>
          <ul>
            {REPOSITORIES.map(r => (
              <li key={r.id}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.fullName} ({r.language}) — {r.description}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact-info" aria-label="Contact Information">
          <h2>Contact Syed Salman Reza</h2>
          <p>Email: <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></p>
          <p>GitHub: <a href={PROFILE.github}>{PROFILE.github}</a></p>
          <p>CodeStorm Hub: <a href={PROFILE.codestorm}>{PROFILE.codestorm}</a></p>
          <p>LinkedIn: <a href={PROFILE.linkedin}>{PROFILE.linkedin}</a></p>
        </section>
      </main>
    </div>
  );
}
