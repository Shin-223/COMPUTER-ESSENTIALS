import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'

export default function HomePage() {
  const { user } = useAuth()

  if (user) {
    return (
      <section className="panel">
        <h1 className="h2">Welcome back</h1>
        <p className="muted">You are signed in. Continue shopping from Products.</p>
        <div style={{ marginTop: 12 }}>
          <Link className="btn primary" to="/products">
            Go to products
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="hero">
        <div className="heroInner">
          <div>
            <h1 className="h1">Computer Essentials Promo Hub</h1>
            <p className="lead">
              Discover curated PC accessories for school, work, and gaming. Sign in to unlock cart and checkout.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
              <Link className="btn primary" to="/login">
                Login to start shopping
              </Link>
              <Link className="btn ghost" to="/promotions">
                View promotions
              </Link>
            </div>
          </div>
          <div className="heroCard">
            <div className="heroStat">
              <div className="heroStatNum">25% Off</div>
              <div className="muted">Student setup bundle</div>
            </div>
            <div className="heroStat">
              <div className="heroStatNum">Free</div>
              <div className="muted">Shipping over $99</div>
            </div>
            <div className="heroStat">
              <div className="heroStatNum">24/7</div>
              <div className="muted">Customer support</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid">
        <article className="card">
          <div className="cardName">Starter Desk Bundle</div>
          <p className="cardBlurb">Keyboard + mouse + headset combo ideal for new setup builds.</p>
          <span className="pill">Promo price this week</span>
        </article>
        <article className="card">
          <div className="cardName">Work From Home Picks</div>
          <p className="cardBlurb">Monitors, webcams, and docks selected for productivity.</p>
          <span className="pill">Best seller</span>
        </article>
        <article className="card">
          <div className="cardName">Gaming Essentials</div>
          <p className="cardBlurb">Low-latency mice and mechanical keyboards with value pricing.</p>
          <span className="pill">Limited stock</span>
        </article>
      </section>
    </>
  )
}
