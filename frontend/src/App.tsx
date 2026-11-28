import { useCallback, useEffect, useState } from 'react'
import './App.css'

const API = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

type Classification = 'Safe' | 'Suspicious' | 'Potentially Fraudulent'

interface Indicator {
  type: string
  value: string
  reason?: string
}

interface ScanResult {
  scan_id: number
  scan_type: string
  risk_score: number
  classification: Classification
  findings: string[]
  indicators: Indicator[]
  method?: string
  domain?: string
  created_at?: string
}

interface Dashboard {
  total_scans?: number
  average_risk_score?: number
  classification_distribution?: Record<string, number>
}

interface GraphNode {
  id: string
  type: string
  label: string
  scan_count: number
}

interface GraphEdge {
  source: string
  target: string
  shared_scans: number
}

interface GraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
  note?: string
}

type Page = 'overview' | 'scanner' | 'scamtrace' | 'history'

function App() {
  const [page, setPage] = useState<Page>('overview')
  const [scanType, setScanType] = useState<'message' | 'url'>('message')
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [dashboard, setDashboard] = useState<Dashboard>({})
  const [history, setHistory] = useState<ScanResult[]>([])
  const [graph, setGraph] = useState<GraphData>({ nodes: [], edges: [] })
  const [apiOnline, setApiOnline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedGraphNodeId, setSelectedGraphNodeId] = useState<string | null>(null)

  const graphPositions = graph.nodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / Math.max(graph.nodes.length, 1) - Math.PI / 2
    return {
      ...node,
      x: 360 + Math.cos(angle) * (graph.nodes.length === 1 ? 0 : 145),
      y: 205 + Math.sin(angle) * (graph.nodes.length === 1 ? 0 : 145),
    }
  })

  const selectedGraphNode =
    graph.nodes.find((node) => node.id === selectedGraphNodeId) ?? null

  const loadData = useCallback(async () => {
    try {
      const responses = await Promise.all([
        fetch(`${API}/health`),
        fetch(`${API}/api/dashboard`),
        fetch(`${API}/api/history?limit=50`),
        fetch(`${API}/api/intelligence/graph`),
      ])

      if (responses.some((response) => !response.ok)) {
        throw new Error('One or more API endpoints are unavailable.')
      }

      const [health, dashboardData, historyData, graphData] =
        await Promise.all(responses.map((response) => response.json()))

      setApiOnline(health.status === 'healthy')
      setDashboard(dashboardData)
      setHistory(
        historyData.scans ?? historyData.items ?? historyData.history ?? [],
      )
      setGraph(graphData)
      setError('')
    } catch {
      setApiOnline(false)
      setError('Cannot connect to the backend. Make sure FastAPI is running on port 8000.')
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  async function analyze() {
    if (!input.trim()) {
      setError('Enter a message or URL to analyze.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const endpoint = scanType === 'message'
        ? '/api/analyze/message'
        : '/api/analyze/url'

      const body = scanType === 'message'
        ? { text: input.trim() }
        : { url: input.trim() }

      const response = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!response.ok) {
        const detail = data?.detail
        const message = typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).filter(Boolean).join('; ')
            : 'Analysis failed.'

        throw new Error(message || 'Analysis failed.')
      }

      setResult(data)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze input.')
    } finally {
      setLoading(false)
    }
  }

  const total = dashboard.total_scans ?? history.length
  const average = dashboard.average_risk_score ?? 0
  const distribution = dashboard.classification_distribution ?? {}
  const suspicious = (distribution.Suspicious ?? 0) +
    (distribution['Potentially Fraudulent'] ?? 0)

  const navItems: { id: Page; icon: string; label: string }[] = [
    { id: 'overview', icon: '▦', label: 'Overview' },
    { id: 'scanner', icon: '⌕', label: 'Security Scanner' },
    { id: 'scamtrace', icon: '◎', label: 'ScamTrace Intelligence' },
    { id: 'history', icon: '◷', label: 'Scan History' },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">F</div>
          <div>
            <div className="brand-name">FraudShield <span>AI</span></div>
            <div className="brand-sub">SCAMTRACE INTELLIGENCE</div>
          </div>
        </div>

        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {page === item.id && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-security">
            <div className="security-icon">◇</div>
            <div>
              <strong>Stay protected</strong>
              <p>Think before you click.</p>
            </div>
          </div>
          <div className="sidebar-version">FRAUDSHIELD AI · v0.1.0</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span><span className="crumb-separator">/</span>
            <strong>{navItems.find((item) => item.id === page)?.label}</strong>
          </div>
          <div className="topbar-right">
            <div className={`api-status ${apiOnline ? 'online' : 'offline'}`}>
              <span className="status-dot" />
              {apiOnline ? 'API CONNECTED' : 'API DISCONNECTED'}
            </div>
            <div className="user-avatar">CS</div>
          </div>
        </header>

        <div className="content">
          {page === 'overview' && (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">INTELLIGENT THREAT DETECTION</div>
                  <h1>Security starts with <span>awareness.</span></h1>
                  <p>Analyze suspicious content, understand digital threats, and uncover connected indicators.</p>
                </div>
                <button className="primary-button" onClick={() => setPage('scanner')}>
                  <span>＋</span> New analysis
                </button>
              </section>

              <section className="stats-grid">
                <StatCard icon="⌕" label="TOTAL SCANS" value={total} detail="Recorded analyses" />
                <StatCard icon="◈" label="AVERAGE RISK" value={`${Number(average).toFixed(1)} / 100`} detail="Across recorded scans" />
                <StatCard icon="⚑" label="SUSPICIOUS" value={suspicious} detail="Flagged for review" />
                <StatCard icon="⛨" label="HIGH RISK" value={distribution['Potentially Fraudulent'] ?? 0} detail="Potentially fraudulent" />
              </section>

              <div className="overview-grid">
                <section className="panel quick-panel">
                  <PanelHeading title="Quick security scan" subtitle="Inspect a message or suspicious URL." />
                  <div className="scan-tabs">
                    <button className={scanType === 'message' ? 'selected' : ''} onClick={() => setScanType('message')}>▤ Message</button>
                    <button className={scanType === 'url' ? 'selected' : ''} onClick={() => setScanType('url')}>↗ URL</button>
                  </div>
                  <textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={scanType === 'message' ? 'Paste a suspicious SMS, email, or chat message...' : 'https://example.com'}
                    rows={5}
                  />
                  <div className="scan-action-row">
                    <span className="input-hint">Your input is analyzed by the local API.</span>
                    <button className="primary-button" onClick={analyze} disabled={loading || !apiOnline}>
                      {loading ? 'Analyzing...' : 'Analyze now →'}
                    </button>
                  </div>
                  {error && <div className="error-message">{error}</div>}
                  {result && <ResultPanel result={result} />}
                </section>

                <section className="panel activity-panel">
                  <PanelHeading title="Recent activity" subtitle="Latest recorded security scans." />
                  {history.length === 0 ? (
                    <EmptyState text="No scans recorded yet. Run your first analysis." />
                  ) : (
                    <div className="activity-list">
                      {history.slice(0, 5).map((scan) => (
                        <div className="activity-row" key={scan.scan_id}>
                          <div className="activity-icon">{scan.scan_type === 'url' ? '↗' : '▤'}</div>
                          <div className="activity-info">
                            <strong>{scan.scan_type === 'url' ? 'URL inspection' : 'Message analysis'}</strong>
                            <span>Scan #{scan.scan_id}</span>
                          </div>
                          <ClassificationBadge value={scan.classification} />
                        </div>
                      ))}
                    </div>
                  )}
                  <button className="text-button" onClick={() => setPage('history')}>View all history →</button>
                </section>
              </div>

              <section className="panel graph-preview">
                <div className="graph-preview-copy">
                  <div className="eyebrow">BEYOND INDIVIDUAL SCANS</div>
                  <h2>Discover connected indicators.</h2>
                  <p>ScamTrace Intelligence maps indicators that appear together across submitted scans.</p>
                  <button className="secondary-button" onClick={() => setPage('scamtrace')}>Explore ScamTrace →</button>
                </div>
                <div className="graph-mini">
                  <div className="graph-mini-line line-one" />
                  <div className="graph-mini-line line-two" />
                  <div className="graph-mini-line line-three" />
                  <div className="graph-mini-node main-node">◎</div>
                  <div className="graph-mini-node node-a">D</div>
                  <div className="graph-mini-node node-b">P</div>
                  <div className="graph-mini-node node-c">U</div>
                </div>
              </section>
            </>
          )}

          {page === 'scanner' && (
            <>
              <PageHeading eyebrow="THREAT ANALYSIS" title="Security scanner" description="Inspect suspicious messages and URLs with explainable risk analysis." />
              <section className="panel scanner-panel">
                <PanelHeading title="Analyze suspicious content" subtitle="Choose an input type and submit content for analysis." />
                <div className="scan-tabs">
                  <button className={scanType === 'message' ? 'selected' : ''} onClick={() => { setScanType('message'); setResult(null) }}>▤ Message analysis</button>
                  <button className={scanType === 'url' ? 'selected' : ''} onClick={() => { setScanType('url'); setResult(null) }}>↗ URL inspection</button>
                </div>
                <label className="field-label">{scanType === 'message' ? 'MESSAGE / EMAIL / CHAT CONTENT' : 'WEBSITE URL'}</label>
                <textarea className="large-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder={scanType === 'message' ? 'Paste the complete suspicious message here...' : 'https://website.example/login'} rows={8} />
                <div className="scanner-footer">
                  <span>Analysis engine: Initial transparent rule-based baseline</span>
                  <button className="primary-button" onClick={analyze} disabled={loading || !apiOnline}>{loading ? 'Analyzing...' : 'Run security analysis →'}</button>
                </div>
                {error && <div className="error-message">{error}</div>}
                {result && <ResultPanel result={result} />}
              </section>
              <div className="notice"><span>ⓘ</span> Results are preliminary indicators, not proof that a message or website is safe or malicious.</div>
            </>
          )}

          {page === 'scamtrace' && (
            <>
              <PageHeading eyebrow="RELATIONSHIP INTELLIGENCE" title="ScamTrace Intelligence" description="Explore indicators that co-occur across submitted scans." />
              <section className="stats-grid graph-stats">
                <StatCard icon="◎" label="INDICATORS" value={graph.nodes.length} detail="Unique extracted indicators" />
                <StatCard icon="⌁" label="RELATIONSHIPS" value={graph.edges.length} detail="Co-occurrence connections" />
                <StatCard icon="◷" label="SCANS ANALYZED" value={total} detail="Recorded submissions" />
              </section>
              <section className="panel intelligence-panel">
                <PanelHeading title="Indicator relationship map" subtitle="Connections represent shared appearances in submitted scans." />
                {graph.nodes.length === 0 ? (
                  <EmptyState text="No indicators available. Submit messages or URLs containing indicators to populate the graph." />
                ) : (
                  <>
                    <div className="graph-visual-panel">
                    <div className="graph-visual-heading">
                      <span>LIVE INDICATOR RELATIONSHIP VIEW</span>
                      <small>Select a node to inspect it</small>
                    </div>

                    <svg className="graph-svg" viewBox="0 0 720 410" role="group" aria-label="Interactive indicator relationship graph">
                      <defs>
                        <filter id="graph-glow">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {graph.edges.map((edge, index) => {
                        const source = graphPositions.find((node) => node.id === edge.source)
                        const target = graphPositions.find((node) => node.id === edge.target)

                        if (!source || !target) return null

                        const middleX = (source.x + target.x) / 2
                        const middleY = (source.y + target.y) / 2

                        return (
                          <g key={`${edge.source}-${edge.target}-${index}`}>
                            <line
                              x1={source.x}
                              y1={source.y}
                              x2={target.x}
                              y2={target.y}
                              className="graph-svg-edge"
                            />
                            <rect
                              x={middleX - 20}
                              y={middleY - 13}
                              width="40"
                              height="25"
                              rx="7"
                              className="graph-edge-label-bg"
                            />
                            <text
                              x={middleX}
                              y={middleY + 4}
                              textAnchor="middle"
                              className="graph-edge-label"
                            >
                              {edge.shared_scans}
                            </text>
                          </g>
                        )
                      })}

                      {graphPositions.map((node) => (
                        <g
                          key={node.id}
                          className={`graph-svg-node ${selectedGraphNodeId === node.id ? 'selected' : ''}`}
                          role="button"
                          tabIndex={0}
                          aria-label={`Select ${node.type} ${node.label}`}
                          onClick={() => setSelectedGraphNodeId(node.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              setSelectedGraphNodeId(node.id)
                            }
                          }}
                        >
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r="29"
                            className={`graph-svg-circle ${node.type}`}
                            filter="url(#graph-glow)"
                          />
                          <text
                            x={node.x}
                            y={node.y + 5}
                            textAnchor="middle"
                            className="graph-svg-icon"
                          >
                            {node.type === 'domain' ? 'D' : node.type === 'phone' ? 'P' : 'U'}
                          </text>
                          <text
                            x={node.x}
                            y={node.y + 48}
                            textAnchor="middle"
                            className="graph-svg-label"
                          >
                            {node.label.length > 25 ? `${node.label.slice(0, 22)}…` : node.label}
                          </text>
                        </g>
                      ))}
                    </svg>

                    <div className="graph-selection">
                      {selectedGraphNode ? (
                        <>
                          <span>SELECTED INDICATOR</span>
                          <strong>{selectedGraphNode.label}</strong>
                          <small>
                            {selectedGraphNode.type.toUpperCase()} · {selectedGraphNode.scan_count} scan(s)
                          </small>
                        </>
                      ) : (
                        <span>Select an indicator above to inspect its details.</span>
                      )}
                    </div>
                  </div>

                  <div className="network-list">
                    <div className="network-nodes">
                      {graph.nodes.map((node) => (
                        <div className="network-node" key={node.id}>
                          <div className={`network-node-icon ${node.type}`}>{node.type === 'domain' ? 'D' : node.type === 'phone' ? 'P' : 'U'}</div>
                          <div className="network-node-text">
                            <strong>{node.label}</strong>
                            <span>{node.type.toUpperCase()} · {node.scan_count} scan(s)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="network-edges">
                      <div className="field-label">CO-OCCURRENCE CONNECTIONS</div>
                      {graph.edges.length === 0 ? <p className="muted">No shared indicator relationships found.</p> : graph.edges.map((edge, index) => (
                        <div className="edge-row" key={`${edge.source}-${edge.target}-${index}`}>
                          <span>{edge.source.replace(':', ' · ')}</span>
                          <span className="edge-connector">⟷</span>
                          <span>{edge.target.replace(':', ' · ')}</span>
                          <small>{edge.shared_scans} shared scan(s)</small>
                        </div>
                      ))}
                    </div>
                  </div>
                  </>
                )}
                <div className="notice"><span>ⓘ</span>{graph.note ?? 'Relationships indicate co-occurrence in submitted scans, not confirmed criminal links.'}</div>
              </section>
            </>
          )}

          {page === 'history' && (
            <>
              <PageHeading eyebrow="ANALYSIS RECORDS" title="Scan history" description="Review previously submitted messages and URLs." />
              <section className="panel history-panel">
                <PanelHeading title="Recorded analyses" subtitle={`${history.length} records currently loaded.`} />
                {history.length === 0 ? <EmptyState text="No scan history is available yet." /> : (
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>SCAN</th><th>TYPE</th><th>RISK SCORE</th><th>CLASSIFICATION</th><th>DATE</th></tr></thead>
                      <tbody>
                        {history.map((scan) => (
                          <tr key={scan.scan_id}>
                            <td>#{scan.scan_id}</td>
                            <td>{scan.scan_type}</td>
                            <td>{scan.risk_score}/100</td>
                            <td><ClassificationBadge value={scan.classification} /></td>
                            <td>{scan.created_at ? new Date(scan.created_at).toLocaleString() : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          <footer className="footer">
            <span>FRAUDSHIELD AI · SCAMTRACE INTELLIGENCE</span>
            <span>Stay alert. Stay protected.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

function StatCard({ icon, label, value, detail }: { icon: string; label: string; value: string | number; detail: string }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </div>
  )
}

function PanelHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return <div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div></div>
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div></section>
}

function ClassificationBadge({ value }: { value: string }) {
  const type = value === 'Safe' ? 'safe' : value === 'Suspicious' ? 'suspicious' : 'danger'
  return <span className={`classification-badge ${type}`}>{value}</span>
}

function ResultPanel({ result }: { result: ScanResult }) {
  return (
    <div className="result-panel">
      <div className="result-heading">
        <div><div className="eyebrow">ANALYSIS RESULT · SCAN #{result.scan_id}</div><h2>Threat assessment</h2></div>
        <ClassificationBadge value={result.classification} />
      </div>
      <div className="risk-score"><strong>{result.risk_score}</strong><span>/ 100 risk score</span></div>
      <div className="risk-track"><div style={{ width: `${Math.min(100, Math.max(0, result.risk_score))}%` }} /></div>
      <div className="result-section">
        <h3>Detection findings</h3>
        {result.findings?.length ? result.findings.map((finding, index) => <div className="finding-row" key={index}><span>◈</span>{finding}</div>) : <p className="muted">No findings returned.</p>}
      </div>
      <div className="result-section">
        <h3>Extracted indicators</h3>
        {result.indicators?.length ? <div className="indicator-list">{result.indicators.map((indicator, index) => <div className="indicator-chip" key={`${indicator.type}-${index}`}><span>{indicator.type}</span><strong>{indicator.value}</strong></div>)}</div> : <p className="muted">No indicators extracted.</p>}
      </div>
      <div className="method-note">Method: {result.method ?? 'Analysis baseline'} · This result is an automated assessment, not a guarantee.</div>
      <div className="safe-action"><strong>Recommended next step</strong><p>{result.classification === 'Safe' ? 'No configured suspicious patterns were detected. Still verify the sender and context before sharing information.' : 'Do not click links, share OTPs, or transfer money until you independently verify the sender through an official channel.'}</p></div>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state"><div>◌</div><p>{text}</p></div>
}

export default App


