export default function ContactPage() {
  return (
    <section className="panel">
      <h2 className="h2">Contact</h2>
      <p className="muted">Need help with products or orders? Reach out anytime.</p>

      <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
        <div className="card">
          <div className="cardName">Email</div>
          <p className="cardBlurb">support@computeressentials.test</p>
        </div>
        <div className="card">
          <div className="cardName">Phone</div>
          <p className="cardBlurb">+63 900 123 4567</p>
        </div>
      </div>
    </section>
  )
}
