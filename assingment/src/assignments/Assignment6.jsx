import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useInRouterContext, useLocation, useNavigate, useParams } from 'react-router-dom'
import './Assignment6.css'

const TASKS_KEY = 'studyspace.assignment6.tasks'
const AUTH_KEY = 'studyspace.assignment6.auth'
const REMEMBER_KEY = 'studyspace.assignment6.remembered-user'
const PRIORITIES = ['Low', 'Medium', 'High']
const STATUSES = ['Raised', 'Pending', 'Closed']
const CATEGORIES = ['Academic', 'Personal']
const DEFAULT_DUE_DATE = '2026-08-28'

function readStorage(key, fallback) {
  try {
    const saved = window.localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function localDateTime() {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function formatDate(value, options = { dateStyle: 'medium' }) {
  if (!value) return 'Not set'
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, options).format(date)
}

function passwordScore(password) {
  return [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length
}

function validateCredentials(username, password) {
  if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username.trim())) {
    return 'Use 3–30 letters, numbers, dots, underscores, or hyphens for your username.'
  }
  if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number.'
  }
  return ''
}

function emptyTask() {
  return {
    title: '',
    description: '',
    priority: 'Medium',
    category: CATEGORIES[0],
    raisedAt: localDateTime(),
    dueDate: DEFAULT_DUE_DATE,
    status: 'Raised',
  }
}

function readTasks() {
  const saved = readStorage(TASKS_KEY, [])
  if (!Array.isArray(saved)) return []

  return saved.map((task) => ({
    ...task,
    category: CATEGORIES.includes(task.category) ? task.category : CATEGORIES[0],
    dueDate: task.dueDate || DEFAULT_DUE_DATE,
    status: ({
      'Not started': 'Raised',
      'In progress': 'Pending',
      Completed: 'Closed',
    })[task.status] || task.status,
  }))
}

function TaskForm({ initialTask, onSubmit, onCancel, submitLabel }) {
  const [task, setTask] = useState(() => ({ ...emptyTask(), ...initialTask }))
  const [error, setError] = useState('')

  function update(field, value) {
    setTask((previous) => ({ ...previous, [field]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!task.title.trim()) {
      setError('Add a task title before saving.')
      return
    }
    if (task.dueDate && task.raisedAt && task.dueDate < task.raisedAt.slice(0, 10)) {
      setError('The due date cannot be earlier than the raised date.')
      return
    }
    setError('')
    onSubmit({ ...task, title: task.title.trim(), description: task.description.trim(), category: task.category.trim() })
  }

  return (
    <form className="a6-form" onSubmit={submit}>
      <label className="a6-field a6-field-wide">
        <span>Task title <b aria-hidden="true">*</b></span>
        <input autoFocus required maxLength={100} value={task.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Read chapter three" />
      </label>
      <label className="a6-field a6-field-wide">
        <span>Description</span>
        <textarea rows="4" maxLength={1200} value={task.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a few details to help you get started…" />
      </label>
      <label className="a6-field">
        <span>Priority</span>
        <select value={task.priority} onChange={(event) => update('priority', event.target.value)}>
          {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
        </select>
      </label>
      <label className="a6-field">
        <span>Category</span>
        <select value={task.category} onChange={(event) => update('category', event.target.value)}>
          {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label className="a6-field">
        <span>Raised date and time</span>
        <input type="datetime-local" value={task.raisedAt} onChange={(event) => update('raisedAt', event.target.value)} />
      </label>
      <label className="a6-field">
        <span>Due date</span>
        <input type="date" value={task.dueDate} onChange={(event) => update('dueDate', event.target.value)} />
      </label>
      <label className="a6-field">
        <span>Status</span>
        <select value={task.status} onChange={(event) => update('status', event.target.value)}>
          {STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
      {error && <p className="a6-alert a6-field-wide" role="alert">{error}</p>}
      <div className="a6-form-actions a6-field-wide">
        <button className="a6-button a6-button-quiet" type="button" onClick={onCancel}>Cancel</button>
        <button className="a6-button a6-button-primary" type="submit">{submitLabel}</button>
      </div>
    </form>
  )
}

function TaskCard({ task, onOpen }) {
  const due = task.dueDate ? formatDate(task.dueDate) : 'No due date'
  return (
    <button className="a6-task-card" type="button" onClick={onOpen} aria-label={`Open ${task.title}`}>
      <span className={`a6-priority-dot a6-priority-${task.priority.toLowerCase()}`} aria-hidden="true" />
      <span className="a6-task-copy">
        <strong>{task.title}</strong>
        <span>{task.category || 'Uncategorized'} <i>·</i> Due {due}</span>
      </span>
      <span className={`a6-status a6-status-${task.status.toLowerCase().replaceAll(' ', '-')}`}>{task.status}</span>
      <span className="a6-task-arrow" aria-hidden="true">↗</span>
    </button>
  )
}

function RouteRenderer({ view, render }) {
  const { taskId } = useParams()
  return render(view, taskId || '')
}

function Assignment6Workspace({ onBack, assignmentNumber = 6 }) {
  const [tasks, setTasks] = useState(() => {
    return readTasks()
  })
  const [auth, setAuth] = useState(() => {
    const saved = readStorage(AUTH_KEY, null)
    return saved && typeof saved.username === 'string' && typeof saved.token === 'string' ? saved : null
  })
  const [rememberedUser, setRememberedUser] = useState(() => readStorage(REMEMBER_KEY, ''))
  const location = useLocation()
  const routerNavigate = useNavigate()
  const nestedRoute = location.pathname.match(/\/(?:tasks(?:\/(?:new|[^/]+))?|completed)\/?$/)
  const routeBase = nestedRoute
    ? location.pathname.slice(0, -nestedRoute[0].length)
    : location.pathname.replace(/\/+$/, '')
  const routeView = location.pathname.endsWith('/tasks/new') ? 'add'
    : location.pathname.endsWith('/tasks') ? 'tasks'
      : location.pathname.endsWith('/completed') ? 'completed'
        : /\/tasks\/[^/]+$/.test(location.pathname) ? 'details' : 'dashboard'
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [login, setLogin] = useState({ username: rememberedUser, password: '', remember: Boolean(rememberedUser) })
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    try { window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)) } catch { /* Storage may be disabled. */ }
  }, [tasks])

  useEffect(() => {
    try {
      if (auth) window.localStorage.setItem(AUTH_KEY, JSON.stringify(auth))
      else window.localStorage.removeItem(AUTH_KEY)
    } catch { /* Storage may be disabled. */ }
  }, [auth])

  function navigate(view, id = '') {
    const destinations = {
      dashboard: routeBase ? `${routeBase}/` : '/',
      tasks: `${routeBase}/tasks`,
      add: `${routeBase}/tasks/new`,
      details: `${routeBase}/tasks/${encodeURIComponent(id)}`,
      completed: `${routeBase}/completed`,
    }
    routerNavigate(destinations[view] || (routeBase ? `${routeBase}/` : '/'), { state: { taskId: id || undefined } })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeTasks = useMemo(() => tasks.filter((task) => task.status !== 'Closed'), [tasks])
  const completedTasks = useMemo(() => tasks.filter((task) => task.status === 'Closed'), [tasks])
  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (routeView === 'completed' ? completedTasks : activeTasks).filter((task) => {
      const matchesSearch = !query || `${task.title} ${task.description} ${task.category}`.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [activeTasks, completedTasks, routeView, search, statusFilter])

  function submitLogin(event) {
    event.preventDefault()
    const issue = validateCredentials(login.username, login.password)
    if (issue) {
      setLoginError(issue)
      return
    }
    const username = login.username.trim()
    setLoginError('')
    setAuth({ username, token: `demo.${btoa(`${username}:${makeId()}`)}.signature`, issuedAt: Date.now() })
    const savedName = login.remember ? username : ''
    setRememberedUser(savedName)
    try {
      if (savedName) window.localStorage.setItem(REMEMBER_KEY, JSON.stringify(savedName))
      else window.localStorage.removeItem(REMEMBER_KEY)
    } catch { /* Storage may be disabled. */ }
  }

  function logout() {
    setAuth(null)
    setLogin((previous) => ({ ...previous, password: '' }))
    navigate('dashboard')
  }

  function saveTask(values, taskId = '') {
    const task = { ...values, id: taskId || makeId(), updatedAt: new Date().toISOString() }
    if (taskId) {
      setTasks((previous) => previous.map((item) => item.id === taskId ? task : item))
    } else {
      setTasks((previous) => [task, ...previous])
    }
    navigate('details', task.id)
  }

  function deleteTask(activeTask) {
    if (!activeTask || !window.confirm(`Delete "${activeTask.title}"? This cannot be undone.`)) return
    setTasks((previous) => previous.filter((task) => task.id !== activeTask.id))
    navigate('tasks')
  }

  function changeStatus(activeTask, status) {
    if (!activeTask) return
    const updatedAt = new Date().toISOString()
    setTasks((previous) => previous.map((task) => task.id === activeTask.id ? { ...task, status, updatedAt } : task))
  }

  function goBack() {
    if (onBack) {
      onBack()
      return
    }
    if (window.history.length > 1) routerNavigate(-1)
    else navigate('dashboard')
  }

  if (!auth) {
    const score = passwordScore(login.password)
    const strength = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'][score]
    return (
      <main className="a6-shell a6-auth-shell">
        <header className="a6-auth-header">
          <a className="a6-brand" href="/" onClick={(event) => { event.preventDefault(); goBack() }} aria-label="Studyspace home"><span className="a6-brand-mark">s</span>studyspace</a>
          <button type="button" className="a6-button a6-button-quiet" onClick={goBack}>← Back</button>
        </header>
        <section className="a6-login-card" aria-labelledby="a6-login-title">
          <div className="a6-eyebrow"><span /> {assignmentNumber === 7 ? 'ASSIGNMENT 7 · AUTHENTICATION' : 'YOUR LEARNING SPACE'}</div>
          <h1 id="a6-login-title">{assignmentNumber === 7 ? <>A secure space<span>.</span></> : <>Welcome back<span>.</span></>}</h1>
          <p>{assignmentNumber === 7 ? 'Explore validated sign-in, password strength, remembered users, and a simulated JWT-backed protected view.' : 'Sign in to pick up where you left off. This workspace is saved on this device.'}</p>
          <form onSubmit={submitLogin} noValidate>
            <label className="a6-field">
              <span>Username</span>
              <input autoComplete="username" required maxLength={30} value={login.username} onChange={(event) => setLogin((previous) => ({ ...previous, username: event.target.value }))} placeholder="Your username" />
            </label>
            <label className="a6-field">
              <span>Password</span>
              <input autoComplete="current-password" required type="password" value={login.password} onChange={(event) => setLogin((previous) => ({ ...previous, password: event.target.value }))} placeholder="At least 8 characters" />
            </label>
            <div className="a6-strength" aria-live="polite">
              <div className="a6-strength-track" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <i className={index < score ? `is-filled strength-${score}` : ''} key={index} />)}</div>
              <span>Password strength: <strong>{login.password ? strength : '—'}</strong></span>
            </div>
            <label className="a6-remember"><input type="checkbox" checked={login.remember} onChange={(event) => setLogin((previous) => ({ ...previous, remember: event.target.checked }))} /> Remember my username</label>
            {loginError && <p className="a6-alert" role="alert">{loginError}</p>}
            <button type="submit" className="a6-button a6-button-primary a6-login-submit">Sign in</button>
          </form>
          <p className="a6-demo-note">Demo sign-in: choose any username and a password with 8+ characters, uppercase, lowercase, and a number. Authentication is simulated and is not suitable for sensitive data.</p>
        </section>
        <footer className="a6-auth-footer">STUDYSPACE <span>{assignmentNumber === 7 ? 'Assignment 7 · Authentication' : 'Make today count ✳'}</span></footer>
      </main>
    )
  }

  if (assignmentNumber === 7) {
    const tokenParts = auth.token.split('.')
    const safeToken = `${tokenParts[0]}.${tokenParts[1]?.slice(0, 18) || ''}…${tokenParts[2] ? `.${tokenParts[2]}` : ''}`
    return (
      <main className="a6-shell a6-auth-shell">
        <header className="a6-auth-header">
          <a className="a6-brand" href="/" onClick={(event) => { event.preventDefault(); goBack() }} aria-label="Studyspace home"><span className="a6-brand-mark">s</span>studyspace</a>
          <button type="button" className="a6-button a6-button-quiet" onClick={goBack}>← Back</button>
        </header>
        <section className="a6-auth-dashboard" aria-labelledby="a6-auth-title">
          <div className="a6-eyebrow"><span /> ASSIGNMENT 7 · AUTHENTICATION</div>
          <h1 id="a6-auth-title">Your account<span>.</span></h1>
          <p className="a6-auth-intro">The protected workspace is available while you are signed in. Your demo session and remembered username are saved on this device.</p>
          <div className="a6-auth-state"><span className="a6-auth-check" aria-hidden="true">✓</span><span><strong>Signed in and protected</strong><small>Authentication is simulated locally for this assignment.</small></span><button className="a6-button a6-button-quiet" type="button" onClick={logout}>Log out</button></div>
          <div className="a6-auth-info-grid">
            <section className="a6-auth-info-card"><span className="a6-auth-info-icon" aria-hidden="true">◉</span><small>USERNAME</small><strong>{auth.username}</strong><p>{rememberedUser === auth.username ? 'Remembered on this device' : 'Username is not remembered'}</p></section>
            <section className="a6-auth-info-card"><span className="a6-auth-info-icon" aria-hidden="true">◷</span><small>SESSION STARTED</small><strong>{formatDate(new Date(auth.issuedAt).toISOString(), { dateStyle: 'medium', timeStyle: 'short' })}</strong><p>Stored locally for this demo</p></section>
          </div>
          <section className="a6-token-card"><div><div className="a6-eyebrow"><span /> SIMULATED JWT</div><h2>Session token</h2><p>This placeholder token demonstrates protected-route state only. It is not a real credential.</p></div><code title="Demo token (not a real credential)">{safeToken}</code></section>
          <div className="a6-auth-footer-note"><span aria-hidden="true">✦</span><p><strong>Password checks are active.</strong> Sign-in requires a valid username and a password with at least 8 characters, including uppercase, lowercase, and a number.</p></div>
        </section>
        <footer className="a6-auth-footer">STUDYSPACE <span>Assignment 7 · Authentication demo</span></footer>
      </main>
    )
  }

  const viewTitles = { dashboard: 'Dashboard', tasks: 'My tasks', add: 'Add a task', details: 'Task details', completed: 'Completed tasks' }
  const greetingName = auth.username.split(/[._-]/)[0]

  function renderView(view, taskId = '') {
    const activeTask = tasks.find((task) => task.id === taskId)
    return (
      <>
        {view === 'dashboard' && (
          <>
            <section className="a6-welcome">
              <div className="a6-eyebrow"><span /> YOUR ASSIGNMENTS</div>
              <h1>A little progress<br />goes a long way<span>.</span></h1>
              <p>Welcome, {greetingName}. Keep your tasks together and take the next small step.</p>
              <button className="a6-button a6-button-primary" type="button" onClick={() => navigate('add')}>＋ Add a task</button>
              <div className="a6-illustration" aria-hidden="true"><i /><b>✓</b><span>✳</span></div>
            </section>
            <section className="a6-overview" aria-label="Task overview">
              {[['All active', activeTasks.length, '▦'], ['Pending', tasks.filter((task) => task.status === 'Pending').length, '↗'], ['Completed', completedTasks.length, '✓'], ['Due soon', activeTasks.filter((task) => task.dueDate && new Date(`${task.dueDate}T23:59:59`) <= new Date(Date.now() + 7 * 86400000)).length, '◷']].map(([label, count, icon]) => (
                <div className="a6-stat" key={label}><span className="a6-stat-icon">{icon}</span><span className="a6-stat-copy"><small>{label}</small><strong>{count}</strong></span></div>
              ))}
            </section>
            <section className="a6-section">
              <div className="a6-section-heading"><div><h2>Up next</h2><p>A clear view of what still needs your attention.</p></div><button className="a6-text-button" type="button" onClick={() => navigate('tasks')}>View all tasks →</button></div>
              {activeTasks.length ? <div className="a6-task-list">{activeTasks.slice(0, 4).map((task) => <TaskCard key={task.id} task={task} onOpen={() => navigate('details', task.id)} />)}</div> : <div className="a6-empty"><span>✳</span><strong>Nothing on your list just yet.</strong><p>Add a task and make a little progress today.</p><button className="a6-button a6-button-primary" type="button" onClick={() => navigate('add')}>Create your first task</button></div>}
            </section>
          </>
        )}

        {(view === 'tasks' || view === 'completed') && (
          <section className="a6-section a6-list-page">
            <div className="a6-page-heading"><div className="a6-eyebrow"><span /> YOUR COLLECTION</div><div className="a6-section-heading"><div><h1>{view === 'completed' ? 'Completed tasks' : 'All tasks'}<span>.</span></h1><p>{view === 'completed' ? 'A look at everything you have finished.' : 'Keep moving forward, one task at a time.'}</p></div>{view !== 'completed' && <button className="a6-button a6-button-primary" onClick={() => navigate('add')} type="button">＋ Add a task</button>}</div></div>
            <div className="a6-filters">
              <label className="a6-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, description, category" aria-label="Search tasks" /></label>
              <label className="a6-filter-label">Status <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
            </div>
            {visibleTasks.length ? <div className="a6-task-list">{visibleTasks.map((task) => <TaskCard key={task.id} task={task} onOpen={() => navigate('details', task.id)} />)}</div> : <div className="a6-empty"><span>✳</span><strong>{search || statusFilter !== 'All' ? 'No matching tasks.' : view === 'completed' ? 'No completed tasks yet.' : 'Your task list is clear.'}</strong><p>{search || statusFilter !== 'All' ? 'Try another search or filter.' : view === 'completed' ? 'Tasks you finish will show up here.' : 'Add a task to get started.'}</p>{view === 'tasks' && <button className="a6-button a6-button-primary" type="button" onClick={() => navigate('add')}>Add a task</button>}</div>}
          </section>
        )}

        {view === 'add' && <section className="a6-section a6-editor"><div className="a6-eyebrow"><span /> NEW TASK</div><h1>Add a task<span>.</span></h1><p className="a6-editor-intro">Capture the details now. You can update them whenever you need.</p><TaskForm onSubmit={(values) => saveTask(values)} onCancel={() => navigate('tasks')} submitLabel="Create task" /></section>}

        {view === 'details' && (activeTask ? (
          <section className="a6-section a6-editor">
            <div className="a6-detail-heading"><button className="a6-back-link" type="button" onClick={() => navigate(activeTask.status === 'Closed' ? 'completed' : 'tasks')}>← Back to tasks</button><button className="a6-delete-button" type="button" onClick={() => deleteTask(activeTask)}>Delete task</button></div>
            <div className="a6-eyebrow"><span /> TASK DETAILS</div><h1>Edit task<span>.</span></h1>
            <TaskForm key={activeTask.id} initialTask={activeTask} onSubmit={(values) => saveTask(values, taskId)} onCancel={() => navigate('tasks')} submitLabel="Save changes" />
            <div className="a6-quick-status"><span>Quick status</span>{STATUSES.map((status) => <button key={status} className={activeTask.status === status ? 'is-current' : ''} type="button" onClick={() => changeStatus(activeTask, status)} aria-pressed={activeTask.status === status}>{status}</button>)}</div>
            <p className="a6-updated">Raised {formatDate(activeTask.raisedAt, { dateStyle: 'medium', timeStyle: 'short' })}{activeTask.updatedAt && ` · Updated ${formatDate(activeTask.updatedAt, { dateStyle: 'medium', timeStyle: 'short' })}`}</p>
          </section>
        ) : <section className="a6-empty a6-missing"><strong>We couldn’t find that task.</strong><p>It may have been deleted or the link may be out of date.</p><button className="a6-button a6-button-primary" type="button" onClick={() => navigate('tasks')}>Back to tasks</button></section>)}
      </>
    )
  }

  return (
    <div className="a6-shell">
      <aside className="a6-sidebar">
        <a className="a6-brand" href="?view=dashboard" onClick={(event) => { event.preventDefault(); navigate('dashboard') }}><span className="a6-brand-mark">s</span>studyspace</a>
        <div className="a6-sidebar-label">WORKSPACE</div>
        <nav className="a6-nav" aria-label="Task manager">
          <button type="button" className={`a6-nav-link ${routeView === 'dashboard' ? 'is-active' : ''}`} onClick={() => navigate('dashboard')}><span aria-hidden="true">⌂</span>Dashboard</button>
          <button type="button" className={`a6-nav-link ${routeView === 'tasks' ? 'is-active' : ''}`} onClick={() => navigate('tasks')}><span aria-hidden="true">▤</span>All tasks <b>{activeTasks.length}</b></button>
          <button type="button" className={`a6-nav-link ${routeView === 'completed' ? 'is-active' : ''}`} onClick={() => navigate('completed')}><span aria-hidden="true">✓</span>Completed <b>{completedTasks.length}</b></button>
        </nav>
        <button className="a6-new-task" type="button" onClick={() => navigate('add')}><span aria-hidden="true">＋</span> New task</button>
        <div className="a6-sidebar-bottom">
          <div className="a6-sidebar-tip"><span aria-hidden="true">✦</span><strong>One step at a time.</strong><small>Your work, all in one place.</small></div>
          <div className="a6-profile">
            <span className="a6-avatar" aria-hidden="true">{auth.username.charAt(0).toUpperCase()}</span>
            <span className="a6-profile-copy"><strong>{auth.username}</strong><small>Student account</small></span>
            <button type="button" onClick={logout} aria-label="Log out">↪</button>
          </div>
        </div>
      </aside>

      <main className="a6-main">
        <header className="a6-topbar">
          <div className="a6-breadcrumb"><button type="button" onClick={goBack} aria-label="Go back">←</button>Workspace <span>/</span> {viewTitles[routeView]}</div>
          <div className="a6-topbar-right"><span>YOUR LEARNING SPACE</span><span className="a6-avatar">{auth.username.charAt(0).toUpperCase()}</span><button type="button" className="a6-logout" onClick={logout}>Log out</button></div>
        </header>
        <div className="a6-page">
          <Routes>
            <Route element={<Outlet />}>
              <Route index element={<RouteRenderer view="dashboard" render={renderView} />} />
              <Route path="tasks" element={<RouteRenderer view="tasks" render={renderView} />} />
              <Route path="tasks/new" element={<RouteRenderer view="add" render={renderView} />} />
              <Route path="tasks/:taskId" element={<RouteRenderer view="details" render={renderView} />} />
              <Route path="completed" element={<RouteRenderer view="completed" render={renderView} />} />
              <Route path="*" element={<Navigate to="../" relative="path" replace />} />
            </Route>
          </Routes>
          <footer className="a6-footer"><span>STUDYSPACE</span><span>Make today count <b>✳</b></span></footer>
        </div>
      </main>
    </div>
  )
}

function Assignment6Router({ onBack, assignmentNumber }) {
  const isInsideRouter = useInRouterContext()
  if (isInsideRouter) return <Assignment6Workspace onBack={onBack} assignmentNumber={assignmentNumber} />
  return (
    <BrowserRouter>
      <Assignment6Workspace onBack={onBack} assignmentNumber={assignmentNumber} />
    </BrowserRouter>
  )
}

export default function Assignment6({ onBack, assignmentNumber = 6 }) {
  return <Assignment6Router onBack={onBack} assignmentNumber={assignmentNumber} />
}
