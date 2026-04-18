export default function PromotionsPage() {
  return (
    <section className="panel">
      <h2 className="h2">Promotions</h2>
      <p className="muted">Current deals and limited-time offers.</p>

      <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
        <article className="card">
          <div className="cardTop">
            <div className="cardName">Back-to-school sale</div>
            <div className="cardPrice">-25%</div>
          </div>
          <p className="cardBlurb">Save on keyboard, mouse, and webcam bundles through the end of the month.</p>
        </article>

        <article className="card">
          <div className="cardTop">
            <div className="cardName">Free shipping promo</div>
            <div className="cardPrice">$0</div>
          </div>
          <p className="cardBlurb">Orders over $99 qualify for free standard shipping.</p>
        </article>
      </div>
    </section>
  )
}
