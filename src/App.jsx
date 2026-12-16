import { useEffect, useState } from 'react'

const startedAt = Date.now()

function formatUptime(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = seconds % 60
  return [hours, minutes, remainder].map((part) => String(part).padStart(2, '0')).join(':')
}

export default function App() {
  const [uptime, setUptime] = useState(0)
  const [checkedAt, setCheckedAt] = useState('Just now')
  const [health, setHealth] = useState('checking')
  const [checking, setChecking] = useState(false)

  async function checkHealth() {
    setChecking(true)
    try {
      const response = await fetch('/api/health', { cache: 'no-store' })
      if (!response.ok) throw new Error('Health check failed')
      const result = await response.json()
      setHealth(result.status === 'healthy' ? 'healthy' : 'degraded')
    } catch {
      setHealth('degraded')
    } finally {
      setCheckedAt(new Intl.DateTimeFormat(undefined, { timeStyle: 'medium' }).format(new Date()))
      setChecking(false)
    }
  }

  useEffect(() => {
    checkHealth()
    const timer = window.setInterval(() => {
      setUptime(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Fieldnote home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>fieldnote<span className="wordmark-period">.</span></span>
        </a>
        <div className="topbar-meta"><span className="live-dot" /> Deployment monitor <span className="meta-divider">/</span> v1.0.0</div>
      </header>

      <section className="overview" aria-labelledby="page-title">
        <div className="eyebrow"><span className="eyebrow-line" /> SYSTEM OVERVIEW</div>
        <div className="overview-row">
          <div>
            <h1 id="page-title">Your deployment,<br /><span>at a glance.</span></h1>
            <p className="intro">A small, live signal that everything is where it should be.</p>
          </div>
          <div className={`health-stamp ${health}`} role="status" aria-live="polite">
            <span className="stamp-icon" aria-hidden="true">{health === 'healthy' ? '✓' : health === 'degraded' ? '!' : '·'}</span>
            <span><strong>{health === 'checking' ? 'Checking' : health === 'healthy' ? 'All systems go' : 'Needs attention'}</strong><small>Application health</small></span>
          </div>
        </div>
      </section>

      <section className="status-panel" aria-label="Deployment details">
        <div className="panel-heading">
          <div><span className="section-index">01</span><h2>Runtime details</h2></div>
          <button className="refresh-button" type="button" onClick={checkHealth} disabled={checking} aria-label="Run health check" title="Run health check">
            <svg className={checking ? 'spinning' : ''} viewBox="0 0 20 20" aria-hidden="true"><path d="M16.2 7.4A6.5 6.5 0 0 0 4.7 5.2L3.3 6.6M3.3 6.6V3.8M3.3 6.6h2.8M3.8 12.6a6.5 6.5 0 0 0 11.5 2.2l1.4-1.4m0 0v2.8m0-2.8h-2.8" /></svg>
          </button>
        </div>
        <div className="metrics-grid">
          <article className="metric">
            <span className="metric-label">Environment</span>
            <div className="metric-value"><span className="env-indicator" /> Development</div>
            <span className="metric-note">Active deployment</span>
          </article>
          <article className="metric">
            <span className="metric-label">App version</span>
            <div className="metric-value mono">1.0.0 <span className="tag">CURRENT</span></div>
            <span className="metric-note">Build identifier</span>
          </article>
          <article className="metric">
            <span className="metric-label">Session uptime</span>
            <div className="metric-value mono">{formatUptime(uptime)}</div>
            <span className="metric-note">Since page load</span>
          </article>
          <article className="metric">
            <span className="metric-label">Last health check</span>
            <div className="metric-value">{checkedAt}</div>
            <span className="metric-note">GET /api/health</span>
          </article>
        </div>
      </section>

      <section className="checks-section" aria-labelledby="checks-title">
        <div className="checks-heading">
          <div><span className="section-index">02</span><h2 id="checks-title">Service checks</h2></div>
          <span className="checks-count">01 CHECK</span>
        </div>
        <div className="check-row">
          <span className={`check-symbol ${health}`} aria-hidden="true">{health === 'healthy' ? '✓' : health === 'degraded' ? '!' : '·'}</span>
          <div className="check-name"><strong>Application endpoint</strong><span>HTTP health probe</span></div>
          <code>/api/health</code>
          <span className={`check-result ${health}`}>{health}</span>
          <span className="check-latency">{health === 'healthy' ? '< 1s' : '—'}</span>
        </div>
      </section>

      <footer className="footer">
        <span><span className="footer-star">✳</span> FIELDNOTE / DEPLOYMENT TEST</span>
        <span>Built for a clear signal.</span>
      </footer>
    </main>
  )
}