import { useMemo, useState } from 'react'
import { Chip, FormControl, InputLabel, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './Assignment11.css'

const STATUSES = ['Completed', 'Processing', 'Pending', 'Cancelled']
const STATUS_COLORS = {
  Completed: '#718b70',
  Processing: '#c69a5e',
  Pending: '#8797a0',
  Cancelled: '#b67c70',
}
const CATEGORIES = ['Home & Living', 'Apparel', 'Electronics', 'Beauty']
const PRODUCTS = {
  'Home & Living': ['Ceramic Vase', 'Linen Throw', 'Oak Side Table', 'Stoneware Set'],
  Apparel: ['Canvas Tote', 'Wool Scarf', 'Cotton Shirt', 'Everyday Jacket'],
  Electronics: ['Desk Lamp', 'Wireless Speaker', 'Travel Charger', 'Headphones'],
  Beauty: ['Botanical Serum', 'Daily Moisturizer', 'Bath Ritual Set', 'Scented Candle'],
}

const ORDER_ROWS = [
  [0, 'Avery Morgan', 'Home & Living', 128.00, 'Completed'],
  [1, 'Jordan Lee', 'Apparel', 84.50, 'Processing'],
  [2, 'Riley Chen', 'Electronics', 219.00, 'Completed'],
  [3, 'Casey Patel', 'Beauty', 56.00, 'Pending'],
  [4, 'Taylor Brooks', 'Home & Living', 164.00, 'Completed'],
  [5, 'Morgan Diaz', 'Apparel', 92.00, 'Cancelled'],
  [6, 'Jamie Wilson', 'Electronics', 149.50, 'Processing'],
  [7, 'Quinn Rivera', 'Beauty', 73.00, 'Completed'],
  [8, 'Alex Kim', 'Home & Living', 238.00, 'Pending'],
  [9, 'Sam Parker', 'Apparel', 67.50, 'Completed'],
  [10, 'Drew Evans', 'Electronics', 189.00, 'Completed'],
  [11, 'Robin Shah', 'Beauty', 42.00, 'Processing'],
  [12, 'Skylar Reed', 'Home & Living', 96.00, 'Completed'],
  [13, 'Cameron Bell', 'Apparel', 112.00, 'Pending'],
  [14, 'Emerson Ward', 'Electronics', 275.00, 'Completed'],
  [15, 'Finley Scott', 'Beauty', 61.00, 'Cancelled'],
  [16, 'Harper Young', 'Home & Living', 143.00, 'Processing'],
  [17, 'Dakota Gray', 'Apparel', 79.00, 'Completed'],
  [18, 'Parker James', 'Electronics', 199.00, 'Pending'],
  [19, 'Kendall Ross', 'Beauty', 88.00, 'Completed'],
  [20, 'Reese Adams', 'Home & Living', 186.00, 'Completed'],
  [21, 'Sage Turner', 'Apparel', 105.00, 'Processing'],
  [22, 'Frankie Cole', 'Electronics', 132.00, 'Completed'],
  [23, 'Noah Bennett', 'Beauty', 49.00, 'Pending'],
  [24, 'Ari Foster', 'Home & Living', 207.00, 'Completed'],
  [25, 'Remy Cooper', 'Apparel', 94.00, 'Cancelled'],
  [26, 'Blake Murphy', 'Electronics', 168.00, 'Processing'],
  [27, 'Elliot Price', 'Beauty', 72.00, 'Completed'],
  [28, 'River James', 'Home & Living', 119.00, 'Pending'],
  [29, 'Milan Clark', 'Apparel', 138.00, 'Completed'],
  [30, 'Avery Morgan', 'Electronics', 226.00, 'Completed'],
  [31, 'Jordan Lee', 'Beauty', 58.00, 'Processing'],
  [32, 'Riley Chen', 'Home & Living', 178.00, 'Completed'],
  [33, 'Casey Patel', 'Apparel', 86.00, 'Pending'],
  [34, 'Taylor Brooks', 'Electronics', 245.00, 'Completed'],
  [35, 'Morgan Diaz', 'Beauty', 64.00, 'Completed'],
  [36, 'Jamie Wilson', 'Home & Living', 151.00, 'Processing'],
  [37, 'Quinn Rivera', 'Apparel', 119.00, 'Completed'],
  [38, 'Alex Kim', 'Electronics', 184.00, 'Pending'],
  [39, 'Sam Parker', 'Beauty', 91.00, 'Completed'],
  [40, 'Drew Evans', 'Home & Living', 221.00, 'Completed'],
  [41, 'Robin Shah', 'Apparel', 74.00, 'Processing'],
  [42, 'Skylar Reed', 'Electronics', 159.00, 'Completed'],
  [43, 'Cameron Bell', 'Beauty', 52.00, 'Pending'],
  [44, 'Emerson Ward', 'Home & Living', 197.00, 'Completed'],
  [45, 'Finley Scott', 'Apparel', 101.00, 'Completed'],
  [46, 'Harper Young', 'Electronics', 238.00, 'Processing'],
  [47, 'Dakota Gray', 'Beauty', 69.00, 'Completed'],
  [48, 'Parker James', 'Home & Living', 134.00, 'Pending'],
  [49, 'Kendall Ross', 'Apparel', 127.00, 'Completed'],
  [50, 'Reese Adams', 'Electronics', 205.00, 'Completed'],
  [51, 'Sage Turner', 'Beauty', 82.00, 'Processing'],
  [52, 'Frankie Cole', 'Home & Living', 169.00, 'Completed'],
  [53, 'Noah Bennett', 'Apparel', 98.00, 'Pending'],
  [54, 'Ari Foster', 'Electronics', 284.00, 'Completed'],
  [55, 'Remy Cooper', 'Beauty', 46.00, 'Cancelled'],
  [56, 'Blake Murphy', 'Home & Living', 154.00, 'Processing'],
  [57, 'Elliot Price', 'Apparel', 108.00, 'Completed'],
  [58, 'River James', 'Electronics', 176.00, 'Pending'],
  [59, 'Milan Clark', 'Beauty', 77.00, 'Completed'],
]

const dayStamp = (daysAgo) => {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() - daysAgo)
  return date
}

const ORDERS = ORDER_ROWS.map(([index, customer, category, amount, status]) => ({
  id: `ORD-${String(4820 + index).padStart(5, '0')}`,
  customer,
  category,
  product: PRODUCTS[category][index % PRODUCTS[category].length],
  amount,
  status,
  date: dayStamp(Math.floor(index / 2)),
  units: 1 + (index % 4),
}))

const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
const shortDate = (date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)

function TrendChart({ orders, range }) {
  const points = useMemo(() => {
    const buckets = range === '7' ? 7 : range === '30' ? 10 : range === '90' ? 12 : 12
    const interval = range === '7' ? 1 : range === '30' ? 3 : range === '90' ? 8 : 10
    return Array.from({ length: buckets }, (_, index) => {
      const start = (buckets - index - 1) * interval
      const end = start + interval
      const periodOrders = orders.filter((order) => {
        const age = Math.floor((Date.now() - order.date.getTime()) / 86400000)
        return age >= start && age < end
      })
      const revenue = periodOrders.reduce((sum, order) => sum + order.amount, 0)
      const sales = periodOrders.reduce((sum, order) => sum + order.units, 0)
      return { label: `Period ${index + 1}`, revenue, sales }
    })
  }, [orders, range])

  const labels = range === '7' ? ['7 days ago', 'Today'] : range === '30' ? ['30 days ago', 'Today'] : ['3 months ago', 'Today']
  return (
    <div className="a11-chart-wrap" role="img" aria-label={`Revenue and sales trend from ${labels[0]} to ${labels[1]}`}>
      <div className="a11-recharts-line">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 2 }} accessibilityLayer>
            <CartesianGrid stroke="#edf0ea" vertical={false} />
            <XAxis dataKey="label" tick={false} axisLine={false} tickLine={false} />
            <YAxis
              yAxisId="revenue"
              tickFormatter={(value) => `$${value}`}
              tick={{ fill: '#9aa29a', fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              width={38}
            />
            <YAxis
              yAxisId="sales"
              orientation="right"
              tick={{ fill: '#9aa29a', fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              width={25}
            />
            <Tooltip formatter={(value, name) => name === 'Revenue' ? [money(value), name] : [`${value} units`, name]} labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ''} />
            <Line yAxisId="revenue" name="Revenue" type="monotone" dataKey="revenue" stroke="#779176" strokeWidth={2.5} dot={{ r: 3, fill: '#fff', strokeWidth: 2 }} activeDot={{ r: 5 }} />
            <Line yAxisId="sales" name="Sales" type="monotone" dataKey="sales" stroke="#c69a5e" strokeWidth={2} dot={{ r: 2.5, fill: '#fff', strokeWidth: 2 }} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="a11-chart-labels"><span>{labels[0]}</span><span>{labels[1]}</span></div>
    </div>
  )
}

function StatusChart({ orders }) {
  const counts = STATUSES.map((status) => ({ status, count: orders.filter((order) => order.status === status).length }))
  const total = counts.reduce((sum, item) => sum + item.count, 0)
  const segments = counts.map(({ status, count }) => ({ name: status, value: count })).filter((segment) => segment.value > 0)
  return (
    <div className="a11-status-chart">
      <div className="a11-recharts-pie" role="img" aria-label={`Order status distribution: ${counts.map((item) => `${item.status} ${item.count}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer>
            <Pie data={segments} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="63%" outerRadius="84%" paddingAngle={2} stroke="none">
              {segments.map((segment) => <Cell key={segment.name} fill={STATUS_COLORS[segment.name]} />)}
            </Pie>
            <Tooltip formatter={(value, name) => [`${value} orders`, name]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="a11-pie-center" aria-hidden="true"><strong>{total}</strong><span>orders</span></div>
      </div>
      <ul className="a11-status-legend">
        {counts.map(({ status, count }) => (
          <li key={status}><span className="a11-status-dot" style={{ '--status-color': STATUS_COLORS[status] }} /><span>{status}</span><strong>{total ? Math.round((count / total) * 100) : 0}%</strong></li>
        ))}
      </ul>
    </div>
  )
}

function Assignment11({ onBack }) {
  const [range, setRange] = useState('30')
  const [category, setCategory] = useState('All categories')
  const [status, setStatus] = useState('All statuses')

  const filteredOrders = useMemo(() => {
    const days = range === 'all' ? Infinity : Number(range)
    const cutoff = new Date()
    cutoff.setHours(0, 0, 0, 0)
    cutoff.setDate(cutoff.getDate() - days)
    return ORDERS.filter((order) =>
      order.date >= cutoff &&
      (category === 'All categories' || order.category === category) &&
      (status === 'All statuses' || order.status === status),
    )
  }, [range, category, status])

  const revenue = filteredOrders.reduce((sum, order) => sum + order.amount, 0)
  const sales = filteredOrders.reduce((sum, order) => sum + order.units, 0)
  const customers = new Set(filteredOrders.map((order) => order.customer)).size
  const recentOrders = [...filteredOrders].sort((a, b) => b.date - a.date || b.id.localeCompare(a.id)).slice(0, 7)
  const statusTotals = STATUSES.map((item) => ({ status: item, count: filteredOrders.filter((order) => order.status === item).length }))

  return (
    <main className="a11-workspace">
      <header className="a11-topbar">
        <div className="a11-breadcrumb">
          {onBack && <button className="a11-back" type="button" onClick={onBack} aria-label="Back to assignments">←</button>}
          <span>Workspace</span><span className="a11-crumb-divider">/</span><span>Assignment 11</span>
        </div>
        <div className="a11-topbar-right"><span>ORDER INTELLIGENCE</span><span className="a11-online-dot" /> LIVE VIEW</div>
      </header>

      <div className="a11-content">
        <section className="a11-heading-row">
          <div>
            <div className="a11-eyebrow"><span /> ASSIGNMENT 11</div>
            <h1>Order <em>overview.</em></h1>
            <p>See how your store is performing, at a glance.</p>
          </div>
          <div className="a11-date-note"><span aria-hidden="true">◷</span> Updated just now</div>
        </section>

        <section className="a11-filter-bar" aria-label="Dashboard filters">
          <div className="a11-filter-title"><span aria-hidden="true">≡</span> FILTER BY</div>
          <FormControl className="a11-filter-control" size="small">
            <InputLabel id="a11-range-label">Date range</InputLabel>
            <Select labelId="a11-range-label" id="a11-range" value={range} label="Date range" onChange={(event) => setRange(event.target.value)}>
              <MenuItem value="7">Last 7 days</MenuItem>
              <MenuItem value="30">Last 30 days</MenuItem>
              <MenuItem value="90">Last 90 days</MenuItem>
              <MenuItem value="all">All time</MenuItem>
            </Select>
          </FormControl>
          <FormControl className="a11-filter-control" size="small">
            <InputLabel id="a11-category-label">Category</InputLabel>
            <Select labelId="a11-category-label" id="a11-category" value={category} label="Category" onChange={(event) => setCategory(event.target.value)}>
              <MenuItem value="All categories">All categories</MenuItem>
              {CATEGORIES.map((item) => <MenuItem value={item} key={item}>{item}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl className="a11-filter-control" size="small">
            <InputLabel id="a11-status-label">Order status</InputLabel>
            <Select labelId="a11-status-label" id="a11-status" value={status} label="Order status" onChange={(event) => setStatus(event.target.value)}>
              <MenuItem value="All statuses">All statuses</MenuItem>
              {STATUSES.map((item) => <MenuItem value={item} key={item}>{item}</MenuItem>)}
            </Select>
          </FormControl>
          <span className="a11-filter-count" role="status">{filteredOrders.length} orders</span>
        </section>

        <section className="a11-metrics" aria-label="Store metrics">
          <Paper component="article" elevation={0} className="a11-metric-card">
            <div className="a11-metric-top"><span className="a11-metric-icon revenue-icon" aria-hidden="true">$</span><span className="a11-metric-period">SELECTED PERIOD</span></div>
            <span className="a11-metric-label">Total revenue</span><strong>{money(revenue)}</strong><span className="a11-metric-foot"><i className="a11-metric-trend">↗</i> Across {filteredOrders.length} orders</span>
          </Paper>
          <Paper component="article" elevation={0} className="a11-metric-card">
            <div className="a11-metric-top"><span className="a11-metric-icon sales-icon" aria-hidden="true">▤</span><span className="a11-metric-period">UNITS SOLD</span></div>
            <span className="a11-metric-label">Sales</span><strong>{sales.toLocaleString()}</strong><span className="a11-metric-foot">Items purchased</span>
          </Paper>
          <Paper component="article" elevation={0} className="a11-metric-card">
            <div className="a11-metric-top"><span className="a11-metric-icon orders-icon" aria-hidden="true">↗</span><span className="a11-metric-period">ALL CHANNELS</span></div>
            <span className="a11-metric-label">Orders</span><strong>{filteredOrders.length.toLocaleString()}</strong><span className="a11-metric-foot">Average order {money(filteredOrders.length ? revenue / filteredOrders.length : 0)}</span>
          </Paper>
          <Paper component="article" elevation={0} className="a11-metric-card">
            <div className="a11-metric-top"><span className="a11-metric-icon customers-icon" aria-hidden="true">♧</span><span className="a11-metric-period">UNIQUE BUYERS</span></div>
            <span className="a11-metric-label">Customers</span><strong>{customers.toLocaleString()}</strong><span className="a11-metric-foot">In this date range</span>
          </Paper>
        </section>

        <section className="a11-chart-grid" aria-label="Order analytics charts">
          <Paper component="article" elevation={0} className="a11-panel a11-trend-panel">
            <div className="a11-panel-heading">
              <div><span className="a11-panel-kicker">REVENUE</span><h2>Sales over time</h2></div>
              <span className="a11-chart-key"><i /> Revenue <i className="a11-sales-key" /> Sales</span>
            </div>
            <TrendChart orders={filteredOrders} range={range} />
          </Paper>
          <Paper component="article" elevation={0} className="a11-panel a11-status-panel">
            <div className="a11-panel-heading"><div><span className="a11-panel-kicker">FULFILLMENT</span><h2>Order status</h2></div></div>
            <StatusChart orders={filteredOrders} />
          </Paper>
        </section>

        <section className="a11-bottom-grid">
          <Paper component="article" elevation={0} className="a11-panel a11-recent-panel">
            <div className="a11-panel-heading a11-recent-heading">
              <div><span className="a11-panel-kicker">THE LATEST</span><h2>Recent orders</h2></div>
              <span className="a11-table-total">{filteredOrders.length} total</span>
            </div>
            <TableContainer className="a11-table-scroll">
              <Table size="small" aria-label="Recent orders">
                <TableHead><TableRow>{['ORDER', 'CUSTOMER', 'PRODUCT', 'DATE', 'AMOUNT', 'STATUS'].map((heading) => <TableCell key={heading}>{heading}</TableCell>)}</TableRow></TableHead>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="a11-order-id">{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.product}</TableCell>
                      <TableCell>{shortDate(order.date)}</TableCell>
                      <TableCell className="a11-amount">{money(order.amount)}</TableCell>
                      <TableCell><Chip size="small" label={<span className="a11-chip-label"><i aria-hidden="true" />{order.status}</span>} className={`a11-status-pill status-${order.status.toLowerCase()}`} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {!recentOrders.length && <div className="a11-table-empty">No orders match these filters.</div>}
          </Paper>

          <Paper component="article" elevation={0} className="a11-panel a11-status-summary">
            <div className="a11-panel-heading"><div><span className="a11-panel-kicker">AT A GLANCE</span><h2>Order pipeline</h2></div></div>
            <div className="a11-pipeline-list">
              {statusTotals.map(({ status: item, count }) => (
                <div className="a11-pipeline-row" key={item}>
                  <span className="a11-pipeline-name"><i style={{ '--status-color': STATUS_COLORS[item] }} />{item}</span>
                  <strong>{count}</strong>
                  <span className="a11-pipeline-track"><i style={{ '--status-color': STATUS_COLORS[item], '--status-width': `${filteredOrders.length ? (count / filteredOrders.length) * 100 : 0}%` }} /></span>
                </div>
              ))}
            </div>
            <div className="a11-pipeline-foot"><span>Completed orders</span><strong>{filteredOrders.length ? Math.round((statusTotals[0].count / filteredOrders.length) * 100) : 0}%</strong></div>
          </Paper>
        </section>

        <footer className="a11-footer"><span>STUDYSPACE · ASSIGNMENT 11</span><span>Good data, better decisions <b>✳</b></span></footer>
      </div>
    </main>
  )
}

export default Assignment11
