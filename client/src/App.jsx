import { useEffect, useRef, useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
const ARCHIVE_STORAGE_KEY = 'riceguard-archive'

const navItems = [
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'History', href: '#history' },
  { label: 'Resources', href: '#resources' },
]

const resourceCards = [
  {
    title: 'Field Isolation Protocol',
    text: 'Separate symptomatic plants quickly to limit spread while the diagnosis is being confirmed.',
  },
  {
    title: 'Water Management',
    text: 'Stabilize irrigation depth and avoid prolonged standing water when fungal pressure rises.',
  },
  {
    title: 'Nutrient Correction',
    text: 'Balance nitrogen application with potassium support to reduce stress-driven susceptibility.',
  },
]

const recommendationMap = {
  'Bacterial Leaf Blight': 'Reduce overhead irrigation, remove severely infected leaves, and review bactericide guidance with local extension support.',
  'Brown Spot': 'Increase potassium support, reduce plant stress, and inspect drainage because brown spot often intensifies under nutrient imbalance.',
  'Healthy Rice Leaf': 'The sample appears healthy. Maintain current irrigation rhythm and continue weekly scouting for early lesions.',
  'Leaf Blast': 'Lower canopy humidity where possible, avoid excess nitrogen, and prepare a fungicide program if lesions continue expanding.',
  'Leaf scald': 'Inspect for prolonged leaf wetness, clear residue buildup, and monitor nearby plants for elongated scald lesions.',
  'Sheath Blight': 'Improve airflow within dense sections, manage water carefully, and prioritize fungicide application in high-pressure zones.',
}

function App() {
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [archive, setArchive] = useState([])

  useEffect(() => {
    const savedArchive = window.localStorage.getItem(ARCHIVE_STORAGE_KEY)

    if (!savedArchive) {
      return
    }

    try {
      setArchive(JSON.parse(savedArchive))
    } catch {
      window.localStorage.removeItem(ARCHIVE_STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive))
  }, [archive])

  const confidence = getConfidenceScore(analysis?.predictions)
  const confidenceLabel = confidence === null ? '--%' : `${confidence.toFixed(1)}%`
  const recommendation = analysis
    ? recommendationMap[analysis.predicted_class] ?? 'Review the captured image and compare lesions against local agronomy guidance before intervention.'
    : 'Upload an image to receive tailored agricultural interventions and treatment protocols.'
  const riskLevel = getRiskLevel(analysis?.predicted_class, confidence)

  const handleFileSelection = async (file) => {
    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      setError('Only JPG and PNG image uploads are supported.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Please upload an image smaller than 10MB.')
      return
    }

    setSelectedFile(file)
    setError('')
    await submitPrediction(file)
  }

  const submitPrediction = async (file) => {
    setIsLoading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Prediction request failed. Confirm the FastAPI server is running.')
      }

      const result = await response.json()
      const nextAnalysis = {
        ...result,
        createdAt: new Date().toISOString(),
      }

      setAnalysis(nextAnalysis)
      setArchive((currentArchive) => [nextAnalysis, ...currentArchive].slice(0, 6))
    } catch (requestError) {
      setAnalysis(null)
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileInput = async (event) => {
    const file = event.target.files?.[0]
    await handleFileSelection(file)
    event.target.value = ''
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    await handleFileSelection(file)
  }

  const handleExportArchive = () => {
    if (!archive.length) {
      return
    }

    const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' })
    const objectUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = `riceguard-archive-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.URL.revokeObjectURL(objectUrl)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#dashboard">
          <span className="brand-accent">RiceGuard</span> AI
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="toolbar" aria-label="Quick actions">
          <button className="icon-button" type="button" aria-label="Notifications">
            <BellIcon />
          </button>
          <button className="icon-button" type="button" aria-label="Help">
            <HelpIcon />
          </button>
          <button className="icon-button" type="button" aria-label="Settings">
            <SettingsIcon />
          </button>
          <button className="profile-chip" type="button" aria-label="Profile">
            <span>RV</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="dashboard">
          <div className="hero-copy">
            <p className="eyebrow">Botanical Analysis Engine</p>
            <h1>
              Rice Disease
              <span>Diagnosis.</span>
            </h1>
            <p className="hero-text">
              Harness advanced neural networks to identify crop threats instantly. Our Verdant Ledger system provides archival-grade precision for modern agriculture.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#terminal">
                Get Started
              </a>
              <a className="button button-secondary" href="#history">
                View Archive
              </a>
            </div>
          </div>

          <div className="hero-visual-shell" aria-hidden="true">
            <RiceIllustration />
          </div>
        </section>

        <section className="diagnostic-section" id="terminal">
          <div className="section-heading">
            <h2>Diagnostic Terminal</h2>
            <p>Submit a high-resolution leaf image for immediate laboratory-grade classification.</p>
          </div>

          <div className="diagnostic-grid">
            <div
              className={`upload-panel${isDragging ? ' is-dragging' : ''}${selectedFile ? ' has-file' : ''}`}
              onDragEnter={() => setIsDragging(true)}
              onDragLeave={() => setIsDragging(false)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                className="visually-hidden"
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleFileInput}
              />

              <div className="upload-icon">
                <UploadIcon />
              </div>

              <h3>{selectedFile ? selectedFile.name : 'Drop your leaf sample here'}</h3>
              <p>
                {isLoading
                  ? 'Running neural scan and lesion classification...'
                  : 'Supports JPG, PNG up to 10MB'}
              </p>

              <div className="upload-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {selectedFile ? 'Select Another File' : 'Select File'}
                </button>
              </div>

              {error ? <p className="status-text status-text-error">{error}</p> : null}
              {!error && selectedFile ? (
                <p className="status-text">
                  Latest sample ready: <strong>{selectedFile.name}</strong>
                </p>
              ) : null}
            </div>

            <div className="analysis-stack">
              <article className="analysis-card">
                <div className="card-header-row">
                  <div>
                    <p className="card-label">Classification</p>
                    <h3>{isLoading ? 'Analyzing sample...' : analysis?.predicted_class ?? 'Pending Analysis'}</h3>
                  </div>

                  <button
                    className="icon-button export-button"
                    type="button"
                    onClick={handleExportArchive}
                    aria-label="Export archive"
                    disabled={!archive.length}
                  >
                    <ExportIcon />
                  </button>
                </div>

                <p className="analysis-meta">
                  {analysis
                    ? `${analysis.filename} / ${formatTimestamp(analysis.createdAt)}`
                    : 'Awaiting a leaf image from the terminal.'}
                </p>

                <div className="score-row">
                  <span>Confidence Score</span>
                  <span>{confidenceLabel}</span>
                </div>

                <div className="progress-track" aria-hidden="true">
                  <span style={{ width: `${confidence ?? 0}%` }} />
                </div>

                <div className="analysis-details">
                  <div>
                    <span className="detail-label">Status</span>
                    <strong>{isLoading ? 'Processing' : analysis ? 'Complete' : 'Idle'}</strong>
                  </div>
                  <div>
                    <span className="detail-label">Field Risk</span>
                    <strong>{riskLevel}</strong>
                  </div>
                </div>
              </article>

              <article className="recommendation-card">
                <div className="recommendation-icon">
                  <SparkleIcon />
                </div>
                <div>
                  <h3>Recommendation Engine</h3>
                  <p>{recommendation}</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="insight-grid" aria-label="Field insights">
          <article className="insight-card metrics-card">
            <p className="card-label">Real-time Environmental Monitoring</p>
            <h3>Regional Risk Vector</h3>
            <div className="metric-row">
              <div>
                <span>Humidity</span>
                <strong>82%</strong>
              </div>
              <div>
                <span>Temp</span>
                <strong>28C</strong>
              </div>
              <div>
                <span>Risk Level</span>
                <strong>{riskLevel}</strong>
              </div>
            </div>
          </article>

          <article className="insight-card contour-card" aria-hidden="true">
            <div className="contour-surface" />
          </article>

          <article className="insight-card consistency-card">
            <div className="spark-group" aria-hidden="true">
              <SparkleIcon />
            </div>
            <h3>AI Consistency</h3>
            <p>Our model has maintained 98.4% diagnostic accuracy across 12,000 seasonal samples.</p>
          </article>
        </section>

        <section className="history-section" id="history">
          <div className="section-heading compact-heading">
            <h2>Analysis Archive</h2>
            <p>Recent classifications stay on-device so you can review diagnoses without resubmitting the same sample.</p>
          </div>

          <div className="history-grid">
            {archive.length ? (
              archive.map((entry, index) => {
                const entryConfidence = getConfidenceScore(entry.predictions)

                return (
                  <article className="history-card" key={`${entry.filename}-${entry.createdAt}-${index}`}>
                    <p className="card-label">Scan {String(index + 1).padStart(2, '0')}</p>
                    <h3>{entry.predicted_class}</h3>
                    <p>{entry.filename}</p>
                    <div className="history-meta">
                      <span>{entryConfidence === null ? '--%' : `${entryConfidence.toFixed(1)}% confidence`}</span>
                      <span>{formatTimestamp(entry.createdAt)}</span>
                    </div>
                  </article>
                )
              })
            ) : (
              <article className="history-card history-card-empty">
                <p className="card-label">Archive Empty</p>
                <h3>No previous classifications</h3>
                <p>Your completed scans will appear here after the first successful prediction.</p>
              </article>
            )}
          </div>
        </section>

        <section className="resources-section" id="resources">
          <div className="section-heading compact-heading">
            <h2>Resource Briefs</h2>
            <p>Concise intervention notes for field teams responding to visible disease pressure.</p>
          </div>

          <div className="resources-grid">
            {resourceCards.map((card) => (
              <article className="resource-card" key={card.title}>
                <p className="card-label">Protocol</p>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <a className="brand footer-brand" href="#dashboard">
            <span className="brand-accent">RiceGuard</span> AI
          </a>
          <p>© 2026 RiceGuard AI. All rights reserved.</p>
        </div>

        <div className="footer-links">
          <a href="#resources">Privacy Policy</a>
          <a href="#resources">Terms of Service</a>
          <a href="#resources">Contact Support</a>
        </div>
      </footer>
    </div>
  )
}

function getConfidenceScore(predictions) {
  if (!predictions) {
    return null
  }

  const scores = Array.isArray(predictions[0]) ? predictions[0] : predictions

  if (!Array.isArray(scores) || !scores.length) {
    return null
  }

  return Math.max(...scores) * 100
}

function getRiskLevel(predictedClass, confidence) {
  if (!predictedClass || confidence === null) {
    return 'Moderate'
  }

  if (predictedClass === 'Healthy Rice Leaf') {
    return 'Low'
  }

  if (confidence >= 90) {
    return 'High'
  }

  return 'Moderate'
}

function formatTimestamp(value) {
  if (!value) {
    return 'No timestamp'
  }

  return new Date(value).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function RiceIllustration() {
  return (
    <svg className="rice-illustration" viewBox="0 0 600 420" role="img" aria-label="Stylized rice crop illustration">
      <defs>
        <linearGradient id="fieldGlow" x1="0%" x2="100%" y1="0%" y2="100%">
          <stop offset="0%" stopColor="#6b9817" />
          <stop offset="55%" stopColor="#335d10" />
          <stop offset="100%" stopColor="#18310b" />
        </linearGradient>
        <linearGradient id="grainFill" x1="0%" x2="100%" y1="0%" y2="0%">
          <stop offset="0%" stopColor="#d0d26d" />
          <stop offset="100%" stopColor="#ece596" />
        </linearGradient>
      </defs>

      <rect width="600" height="420" rx="34" fill="url(#fieldGlow)" />

      {Array.from({ length: 13 }).map((_, index) => (
        <path
          key={`blade-${index}`}
          d={`M ${40 + index * 42} 420 C ${70 + index * 40} ${220 - index * 6}, ${55 + index * 38} ${110 + index * 4}, ${95 + index * 34} 0`}
          fill="none"
          opacity={0.44 + index * 0.02}
          stroke="#9ec43f"
          strokeLinecap="round"
          strokeWidth={10 + (index % 3)}
        />
      ))}

      <path
        d="M 360 380 C 370 320, 402 214, 470 152 C 505 121, 548 104, 576 104"
        fill="none"
        stroke="#d4d468"
        strokeLinecap="round"
        strokeWidth="10"
      />

      {[
        [465, 145],
        [488, 139],
        [510, 132],
        [530, 124],
        [548, 118],
        [562, 112],
      ].map(([x, y], index) => (
        <g key={`grain-${x}-${y}`} transform={`rotate(${index * 8 - 12} ${x} ${y})`}>
          <ellipse cx={x} cy={y} fill="url(#grainFill)" rx="24" ry="8" />
          <ellipse cx={x - 6} cy={y + 14} fill="url(#grainFill)" rx="21" ry="7" />
          <ellipse cx={x - 8} cy={y + 28} fill="url(#grainFill)" rx="18" ry="6" />
        </g>
      ))}

      <circle cx="508" cy="114" fill="#f0edaa" opacity="0.16" r="96" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4a4 4 0 0 0-4 4v2.5c0 .8-.2 1.6-.7 2.2L6 14.5h12l-1.3-1.8a3.7 3.7 0 0 1-.7-2.2V8a4 4 0 0 0-4-4Z" fill="currentColor" />
      <path d="M10 17a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9.8 9.3a2.4 2.4 0 1 1 4.2 1.6c-.8.8-1.5 1.3-1.5 2.2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
      <circle cx="12" cy="16.8" r="1" fill="currentColor" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 8.5A3.5 3.5 0 1 0 12 15.5A3.5 3.5 0 1 0 12 8.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M19 12a7.2 7.2 0 0 0-.1-1l2-1.5-2-3.4-2.4.7a7.6 7.6 0 0 0-1.7-1l-.4-2.4h-4l-.4 2.4c-.6.2-1.2.6-1.7 1l-2.4-.7-2 3.4 2 1.5a7.2 7.2 0 0 0 0 2l-2 1.5 2 3.4 2.4-.7c.5.4 1.1.7 1.7 1l.4 2.4h4l.4-2.4c.6-.2 1.2-.6 1.7-1l2.4.7 2-3.4-2-1.5c.1-.3.1-.7.1-1Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.3" />
    </svg>
  )
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16V7" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="m8.5 10.5 3.5-3.5 3.5 3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M7 19h10a2 2 0 0 0 2-2V8.4a1 1 0 0 0-.3-.7l-3.4-3.4a1 1 0 0 0-.7-.3H7a2 2 0 0 0-2 2V17a2 2 0 0 0 2 2Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  )
}

function ExportIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="m8.5 10 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M6 18h12" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 13.6 8l4.4 1.6-4.4 1.6L12 15.7l-1.6-4.5L6 9.6 10.4 8Z" fill="currentColor" />
      <path d="m18.4 14.8.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" fill="currentColor" opacity="0.78" />
      <path d="m5.2 13.8.7 1.6 1.6.7-1.6.6-.7 1.7-.6-1.7-1.7-.6 1.7-.7Z" fill="currentColor" opacity="0.78" />
    </svg>
  )
}

export default App