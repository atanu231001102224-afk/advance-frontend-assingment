import { useMemo, useState } from 'react'
import './Assignment8.css'

const STORAGE_KEY = 'studyspace-expenses-v1'
const CATEGORIES = ['Food', 'Transport', 'Housing', 'Shopping', 'Health', 'Entertainment', 'Other']
const COLORS = ['#718b70', '#c18e62', '#8092a1', '#b57c75', '#a8a66f', '#8e7c9c', '#9caa9e']
const today = new Date().toISOString().slice(0, 10)

function readExpenses() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved)
      ? saved.map((item) => ({ ...item, type: item.type === 'income' ? 'income' : 'expense' }))
      : []
  } catch {
    return []
  }
}

function money(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(value)
}

function dateLabel(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function monthLabel(month) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function polarPoint(cx, cy, radius, angle) {
  const radians = (angle - 90) * Math.PI / 180
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)]
}

function PieChart({ data, total }) {
  if (!total) return <div className="a8-chart-empty">Add an expense to see your breakdown.</div>
  let startAngle = 0
  const slices = data.map((item) => {
    const angle = item.amount / total * 360
    const start = polarPoint(90, 90, 76, startAngle)
    const end = polarPoint(90, 90, 76, startAngle + angle)
    const path = angle >= 359.99
      ? 'M 90 14 A 76 76 0 1 1 89.99 14 Z'
      : `M 90 90 L ${start[0]} ${start[1]} A 76 76 0 ${angle > 180 ? 1 : 0} 1 ${end[0]} ${end[1]} Z`
    startAngle += angle
    return <path key={item.category} d={path} fill={item.color} stroke="#fff" strokeWidth="2" />
  })

  return <svg className="a8-pie" viewBox="0 0 180 180" role="img" aria-label="Expense share by category">{slices}</svg>
}

function BarChart({ data, max }) {
  if (!data.some((item) => item.income > 0 || item.expense > 0)) return <div className="a8-chart-empty">Add income or expenses to compare them.</div>
  const chartHeight = 126
  const width = 300
  const groupWidth = width / data.length
  const barWidth = Math.min(12, groupWidth * 0.3)
  return (
    <svg className="a8-plot" viewBox={`0 0 ${width} 160`} role="img" aria-label="Monthly income compared with expenses">
      {[0, 1, 2].map((line) => <line key={line} x1="0" x2={width} y1={line * 42 + 8} y2={line * 42 + 8} className="a8-gridline" />)}
      {data.map((item, index) => {
        const x = index * groupWidth + (groupWidth - barWidth * 2 - 3) / 2
        const incomeHeight = item.income ? Math.max(3, item.income / max * chartHeight) : 0
        const expenseHeight = item.expense ? Math.max(3, item.expense / max * chartHeight) : 0
        return (
          <g key={item.month}>
            <rect x={x} y={chartHeight + 10 - incomeHeight} width={barWidth} height={incomeHeight} rx="2" fill="#80977c">
              <title>{`${item.label} income: ${money(item.income)}`}</title>
            </rect>
            <rect x={x + barWidth + 3} y={chartHeight + 10 - expenseHeight} width={barWidth} height={expenseHeight} rx="2" fill="#c18e62">
              <title>{`${item.label} expenses: ${money(item.expense)}`}</title>
            </rect>
            <text x={index * groupWidth + groupWidth / 2} y="153" textAnchor="middle" className="a8-axis-label">{item.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

function LineChart({ data, max }) {
  if (!data.some((item) => item.amount > 0)) return <div className="a8-chart-empty">Add expenses to see the daily trend.</div>
  const width = 300
  const height = 126
  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : index * width / (data.length - 1)
    const y = height - (item.amount / max) * (height - 12) + 6
    return `${x},${y}`
  }).join(' ')
  return (
    <svg className="a8-plot" viewBox={`0 0 ${width} 160`} role="img" aria-label="Daily expense trend">
      {[0, 1, 2].map((line) => <line key={line} x1="0" x2={width} y1={line * 42 + 8} y2={line * 42 + 8} className="a8-gridline" />)}
      <polyline points={points} fill="none" stroke="#718b70" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((item, index) => {
        const x = data.length === 1 ? width / 2 : index * width / (data.length - 1)
        const y = height - (item.amount / max) * (height - 12) + 6
        return (
          <g key={item.month}>
            <circle cx={x} cy={y} r="4" fill="#fff" stroke="#718b70" strokeWidth="2">
              <title>{`${item.label}: ${money(item.amount)}`}</title>
            </circle>
            {(index % 5 === 0 || index === data.length - 1) && <text x={x} y="153" textAnchor="middle" className="a8-axis-label">{item.label}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function downloadCsv(expenses) {
  const escapeCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
  const rows = [
    ['Date', 'Type', 'Category', 'Description', 'Amount'],
    ...expenses.map(({ date, type, category, note, amount }) => [date, type, category, note, amount]),
  ]
  const blob = new Blob([rows.map((row) => row.map(escapeCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'studyspace-expenses.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export default function Assignment8({ onBack }) {
  const [expenses, setExpenses] = useState(readExpenses)
  const [month, setMonth] = useState(today.slice(0, 7))
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ amount: '', date: today, category: 'Food', note: '', type: 'expense' })
  const [message, setMessage] = useState('')

  const selectedTransactions = useMemo(() => expenses.filter((item) => item.date?.startsWith(month)), [expenses, month])
  const selectedExpenses = useMemo(() => selectedTransactions.filter((item) => item.type !== 'income'), [selectedTransactions])
  const selectedIncome = useMemo(() => selectedTransactions.filter((item) => item.type === 'income'), [selectedTransactions])
  const filteredExpenses = useMemo(() => selectedTransactions
    .filter((item) => categoryFilter === 'All categories' || item.category === categoryFilter)
    .filter((item) => `${item.note} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [selectedTransactions, categoryFilter, query])
  const total = selectedExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const income = selectedIncome.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const categoryData = CATEGORIES.map((category, index) => ({
    category,
    color: COLORS[index],
    amount: selectedExpenses.filter((item) => item.category === category).reduce((sum, item) => sum + Number(item.amount || 0), 0),
  })).filter((item) => item.amount > 0)
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate()
  const dailyData = Array.from({ length: daysInMonth }, (_, index) => {
    const day = String(index + 1).padStart(2, '0')
    const dayExpenses = selectedExpenses.filter((item) => item.date.endsWith(`-${day}`))
    return { day: index + 1, label: `${index + 1}`, amount: dayExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0) }
  })
  const dailyMax = Math.max(...dailyData.map((item) => item.amount), 1)
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 - (5 - index), 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return {
      month: key,
      label: date.toLocaleDateString(undefined, { month: 'short' }),
      income: expenses.filter((item) => item.type === 'income' && item.date?.startsWith(key)).reduce((sum, item) => sum + Number(item.amount || 0), 0),
      expense: expenses.filter((item) => item.type !== 'income' && item.date?.startsWith(key)).reduce((sum, item) => sum + Number(item.amount || 0), 0),
    }
  })
  const monthlyMax = Math.max(...monthlyData.flatMap((item) => [item.income, item.expense]), 1)

  function persist(nextExpenses) {
    setExpenses(nextExpenses)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExpenses))
      setMessage('')
    } catch {
      setMessage('Your browser could not save changes. Check local storage settings.')
    }
  }

  function addExpense(event) {
    event.preventDefault()
    const amount = Number(form.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage('Enter an amount greater than zero.')
      return
    }
    persist([{ ...form, id: `${Date.now()}-${Math.random()}`, amount, note: form.note.trim() || (form.type === 'income' ? 'Income' : 'Expense') }, ...expenses])
    setForm({ amount: '', date: today, category: 'Food', note: '', type: 'expense' })
  }

  function deleteExpense(id) {
    persist(expenses.filter((item) => item.id !== id))
  }

  return (
    <main className="a8-workspace">
      <header className="a8-topbar">
        <div className="a8-breadcrumb">Workspace <span>/</span> Assignments <span>/</span> Assignment 08</div>
        <span className="a8-workspace-tag">STUDYSPACE WORKSPACE</span>
      </header>
      <div className="a8-content">
        {onBack && <button className="a8-back" type="button" onClick={onBack}>← Back to assignments</button>}
        <section className="a8-hero">
          <div>
            <div className="a8-eyebrow"><span /> ASSIGNMENT 08 · PERSONAL FINANCE</div>
            <h1>Make every dollar<br />a little more <em>mindful.</em></h1>
            <p>A calm place to track where your money goes, one day at a time.</p>
          </div>
          <div className="a8-hero-mark" aria-hidden="true"><span>$</span><i>✳</i></div>
        </section>

        <section className="a8-summary" aria-label={`${monthLabel(month)} expense summary`}>
          <div className="a8-summary-title"><span className="a8-summary-icon" aria-hidden="true">▦</span><div><small>MONTHLY OVERVIEW</small><h2>{monthLabel(month)}</h2></div></div>
          <label className="a8-month-picker">Choose month<input aria-label="Choose summary month" type="month" value={month} onChange={(event) => setMonth(event.target.value || today.slice(0, 7))} /></label>
          <div className="a8-summary-stat"><strong>{money(total)}</strong><span>total spent</span></div>
          <span className="a8-summary-divider" />
          <div className="a8-summary-stat"><strong>{money(income)}</strong><span>total income</span></div>
          <span className="a8-summary-divider" />
          <div className="a8-summary-stat"><strong>{money(income - total)}</strong><span>net balance</span></div>
        </section>

        <div className="a8-main-grid">
          <section className="a8-panel a8-add-panel">
            <div className="a8-panel-heading"><div><small>QUICK ENTRY</small><h2>Add an expense</h2></div><span aria-hidden="true">＋</span></div>
            <form className="a8-expense-form" onSubmit={addExpense}>
              <label>Amount <span className="a8-input-prefix">$<input required type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></span></label>
              <label>Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
              <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label>Transaction type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="expense">Expense</option><option value="income">Income</option></select></label>
              <label>Description<input maxLength="80" placeholder="What was it for?" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label>
              <button className="a8-primary-button" type="submit">Add expense <span aria-hidden="true">↗</span></button>
            </form>
            {message && <p className="a8-message" role="status">{message}</p>}
          </section>
          <section className="a8-panel a8-category-panel">
            <div className="a8-panel-heading"><div><small>AT A GLANCE</small><h2>Spending by category</h2></div></div>
            <div className="a8-pie-layout">
              <PieChart data={categoryData} total={total} />
              <ul className="a8-legend">{categoryData.length ? categoryData.map((item) => <li key={item.category}><i style={{ backgroundColor: item.color }} /><span>{item.category}</span><strong>{money(item.amount)}</strong></li>) : <li className="a8-legend-empty">No categories this month yet.</li>}</ul>
            </div>
          </section>
        </div>

        <div className="a8-chart-grid">
          <section className="a8-panel a8-chart-panel">
            <div className="a8-panel-heading"><div><small>LAST 6 MONTHS</small><h2>Income vs expense</h2></div><span className="a8-chart-unit">USD</span></div>
            <div className="a8-chart-legend"><span><i className="a8-income-color" /> Income</span><span><i className="a8-expense-color" /> Expense</span></div>
            <BarChart data={monthlyData} max={monthlyMax} />
          </section>
          <section className="a8-panel a8-chart-panel"><div className="a8-panel-heading"><div><small>THIS MONTH</small><h2>Daily expense trend</h2></div><span className="a8-chart-unit">USD</span></div><LineChart data={dailyData} max={dailyMax} /></section>
        </div>

        <section className="a8-panel a8-transactions">
          <div className="a8-list-heading"><div><small>YOUR ACTIVITY</small><h2>Recent transactions</h2></div><button className="a8-export-button" type="button" onClick={() => downloadCsv(filteredExpenses)} disabled={!filteredExpenses.length}>↓ <span>Export CSV</span></button></div>
          <div className="a8-filters">
            <label className="a8-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search expenses" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search expenses" /></label>
            <label className="a8-filter-select"><span className="a8-sr-only">Filter by category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
          </div>
          <div className="a8-expense-list">
            {filteredExpenses.length ? filteredExpenses.map((expense) => <article className="a8-expense-row" key={expense.id}>
              <span className="a8-expense-symbol" style={{ color: expense.type === 'income' ? '#718b70' : COLORS[CATEGORIES.indexOf(expense.category)] || COLORS[6] }} aria-hidden="true">{expense.type === 'income' ? '+' : expense.category.slice(0, 1)}</span>
              <div className="a8-expense-details"><strong>{expense.note || (expense.type === 'income' ? 'Income' : 'Expense')}</strong><span>{expense.type === 'income' ? 'Income' : expense.category} · {dateLabel(expense.date)}</span></div>
              <strong className={`a8-expense-amount${expense.type === 'income' ? ' a8-income-amount' : ''}`}>{expense.type === 'income' ? '+' : '−'}{money(Number(expense.amount))}</strong>
              <button className="a8-delete" type="button" onClick={() => deleteExpense(expense.id)} aria-label={`Delete ${expense.note || 'expense'}`}>×</button>
            </article>) : <div className="a8-empty-state"><span aria-hidden="true">✳</span><strong>No expenses found</strong><p>{selectedExpenses.length ? 'Try adjusting your search or category filter.' : 'Add your first expense to start your monthly overview.'}</p></div>}
          </div>
        </section>
        <footer className="a8-footer"><span>STUDYSPACE · ASSIGNMENT 08</span><span>Little steps add up <b>✳</b></span></footer>
      </div>
    </main>
  )
}
