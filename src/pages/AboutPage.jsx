export default function AboutPage() {
  return (
    <section className="panel">
      <h2 className="h2">About Computer Essentials</h2>
      <p className="muted">
        We provide reliable and affordable PC accessories for students, professionals, and gamers.
      </p>
      <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
        <div className="card">
          <div className="cardName">Our mission</div>
          <p className="cardBlurb">Make quality tech essentials accessible with clear pricing and trusted support.</p>
        </div>
        <div className="card">
          <div className="cardName">Why choose us</div>
          <p className="cardBlurb">Curated catalog, practical bundles, and transparent product details.</p>
        </div>
      </div>
    </section>
  )
}
