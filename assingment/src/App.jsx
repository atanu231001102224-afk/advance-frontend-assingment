import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import Assignment3 from './assignments/Assignment3.jsx'
import Assignment4 from './assignments/Assignment4.jsx'
import Assignment5 from './assignments/Assignment5.jsx'
import Assignment6 from './assignments/Assignment6.jsx'
import Assignment8 from './assignments/Assignment8.jsx'
import Assignment9 from './assignments/Assignment9.jsx'
import Assignment10 from './assignments/Assignment10.jsx'
import Assignment11 from './assignments/Assignment11.jsx'
import Assignment12 from './assignments/Assignment12.jsx'
import Assignment13 from './assignments/Assignment13.jsx'
import './App.css'

const assignmentPages = {
  3: Assignment3,
  4: Assignment4,
  5: Assignment5,
  6: Assignment6,
  7: Assignment6,
  8: Assignment8,
  9: Assignment9,
  10: Assignment10,
  11: Assignment11,
  12: Assignment12,
  13: Assignment13,
}

function AppFrame({ children, assignmentNumber }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label="Studyspace dashboard">
          <span className="brand-mark">s</span>
          <span>studyspace</span>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <Link className={`nav-link${assignmentNumber === undefined ? ' active' : ''}`} to="/">
            <span className="nav-icon" aria-hidden="true">⌂</span>
            Dashboard
          </Link>
          <Link className={`nav-link${assignmentNumber !== undefined ? ' active' : ''}`} to="/#assignments">
            <span className="nav-icon list-icon" aria-hidden="true">▤</span>
            Assignments
            <span className="nav-count">11</span>
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-sparkle" aria-hidden="true">✦</span>
            <p>One step at a time.</p>
            <span>Your work, all in one place.</span>
          </div>
          <div className="profile">
            <div className="avatar" aria-hidden="true">S</div>
            <div>
              <strong>My workspace</strong>
              <span>Student account</span>
            </div>
            <span className="profile-menu" aria-hidden="true">···</span>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <Link to="/">Workspace</Link>
            <span>/</span>
            {assignmentNumber === undefined ? 'Dashboard' : `Assignment ${assignmentNumber}`}
          </div>
          <div className="topbar-right">
            <span className="today-label">YOUR LEARNING SPACE</span>
            <div className="top-avatar" aria-hidden="true">S</div>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </div>
    </div>
  )
}

function Dashboard() {
  const assignments = Array.from({ length: 11 }, (_, index) => index + 3)

  return (
    <AppFrame>
      <main className="dashboard-page">
      <section className="welcome">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR ASSIGNMENTS</div>
          <h1>A little progress<br />goes a long way<span>.</span></h1>
          <p className="welcome-copy">
            Keep all your assignments together and jump into the one you want to work on.
          </p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-sun" />
          <span className="art-page page-back" />
          <span className="art-page page-front"><i /><i /><i /></span>
          <span className="art-star">✳</span>
        </div>
      </section>

      <section className="overview" aria-label="Assignment overview">
        <div className="overview-copy">
          <span className="overview-icon" aria-hidden="true">▦</span>
          <div>
            <span className="overview-label">YOUR COLLECTION</span>
            <h2>Assignment overview</h2>
          </div>
        </div>
        <div className="overview-stats">
          <div className="stat">
            <strong>11</strong>
            <span>workspaces ready</span>
          </div>
          <span className="stat-divider" />
          <div className="stat range-stat">
            <strong>03 <span>—</span> 13</strong>
            <span>assignment range</span>
          </div>
        </div>
      </section>

      <section className="assignments-section" id="assignments">
        <div className="section-heading">
          <div>
            <h2>All assignments</h2>
            <p>Choose an assignment to open its workspace.</p>
          </div>
          <span className="range-pill">03—13 <span>·</span> 11 total</span>
        </div>

        <div className="assignment-grid">
          {assignments.map((number, index) => (
            <Link
              className="assignment-card"
              key={number}
              to={`/assignment/${number}`}
              aria-label={`Open Assignment ${number}`}
            >
              <span className={`card-number tone-${index % 5}`}>{String(number).padStart(2, '0')}</span>
              <span className="card-details">
                <strong>Assignment {number}</strong>
                <span>Open workspace</span>
              </span>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="page-footer">
        <span>STUDYSPACE</span>
        <span>Make today count <b>✳</b></span>
      </footer>
      </main>
    </AppFrame>
  )
}

function AssignmentWorkspace() {
  const { assignmentNumber: assignmentParam } = useParams()
  const navigate = useNavigate()
  const assignmentNumber = Number(assignmentParam)
  const AssignmentPage = assignmentPages[assignmentNumber]

  if (!Number.isInteger(assignmentNumber) || assignmentNumber < 3 || assignmentNumber > 13) {
    return <Navigate to="/" replace />
  }

  return (
    <AppFrame assignmentNumber={assignmentNumber}>
      <div className="workspace-heading">
        <button className="back-button" type="button" onClick={() => navigate('/')}>
          <span aria-hidden="true">←</span> Back to dashboard
        </button>
        <span className="workspace-number">ASSIGNMENT {String(assignmentNumber).padStart(2, '0')}</span>
      </div>
      {AssignmentPage ? (
        <AssignmentPage assignmentNumber={assignmentNumber} onBack={() => navigate('/')} />
      ) : (
        <section className="coming-soon">
          <span className="coming-soon-icon" aria-hidden="true">✦</span>
          <p className="overview-label">WORKSPACE COMING SOON</p>
          <h1>Assignment {assignmentNumber}</h1>
          <p>Share the requirements for this assignment and it will be added here.</p>
          <button className="back-button" type="button" onClick={() => navigate('/')}>Return to dashboard</button>
        </section>
      )}
    </AppFrame>
  )
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assignment/:assignmentNumber/*" element={<AssignmentWorkspace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
