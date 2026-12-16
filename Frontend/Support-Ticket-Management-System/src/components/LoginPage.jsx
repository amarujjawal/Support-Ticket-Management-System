import { useState } from 'react'
import { authApi } from '../services/api.js'
import Icon from './Icon.jsx'

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await authApi.login({ email, password })
      onLogin(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="Sign in to SupportDesk">
        <div className="auth-brand-panel">
          <div className="brand">
            <span className="brand-mark"><Icon name="ticket" /></span>
            <span>SupportDesk</span>
          </div>
          <div className="auth-brand-copy">
            <div className="eyebrow">CUSTOMER CARE, SIMPLIFIED</div>
            <h2>Every conversation, in one place.</h2>
            <p>Stay on top of customer requests and make every support moment count.</p>
          </div>
          <div className="auth-brand-footer">A calmer way to support your customers.</div>
        </div>

        <div className="login-panel">
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-copy">
              <div className="eyebrow">WELCOME BACK</div>
              <h1>Sign in to your account</h1>
              <p>Enter your account details to continue to your support workspace.</p>
            </div>

            {error && <div className="inline-error" role="alert">{error}</div>}

            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input
                autoComplete="email"
                id="login-email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                required
                type="email"
                value={email}
              />
            </div>
            <div className="field">
              <label htmlFor="login-password">Password</label>
              <input
                autoComplete="current-password"
                id="login-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type="password"
                value={password}
              />
            </div>
            <button className="primary-button login-submit" disabled={loading} type="submit">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
            <div className="demo-credentials">
              <strong>Test account</strong>
              demo@supportdesk.com · Demo123!
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
