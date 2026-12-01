import { useMemo, useState } from 'react'
import './assignments.css'

const departments = ['Crop Production', 'Dairy', 'Veterinary', 'Farm Operations']

const starterEmployees = [
  { id: 1, employeeId: 'F-1001', name: 'Avery Green', department: 'Crop Production', gender: 'Female', phone: '555-0101', localAddress: 'North Farm Lane', permanentAddress: 'Meadow County' },
  { id: 2, employeeId: 'F-1002', name: 'Maya Reed', department: 'Dairy', gender: 'Female', phone: '555-0102', localAddress: 'West Barn Road', permanentAddress: 'Willow Creek' },
  { id: 3, employeeId: 'F-1003', name: 'Noah Brooks', department: 'Veterinary', gender: 'Male', phone: '555-0103', localAddress: 'Orchard Cottage', permanentAddress: 'Pine Valley' },
  { id: 4, employeeId: 'F-1004', name: 'Sofia Lane', department: 'Farm Operations', gender: 'Female', phone: '555-0104', localAddress: 'South Field House', permanentAddress: 'Cedar Ridge' },
  { id: 5, employeeId: 'F-1005', name: 'Ethan Cole', department: 'Crop Production', gender: 'Male', phone: '555-0105', localAddress: 'Mill Road Farm', permanentAddress: 'Lake District' },
  { id: 6, employeeId: 'F-1006', name: 'Iris Morgan', department: 'Dairy', gender: 'Female', phone: '555-0106', localAddress: 'Hilltop Farm', permanentAddress: 'Maple Township' },
]

const emptyEmployee = {
  employeeId: '',
  name: '',
  department: departments[0],
  gender: '',
  phone: '',
  localAddress: '',
  permanentAddress: '',
}

function Assignment3() {
  const [employees, setEmployees] = useState(starterEmployees)
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All departments')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyEmployee)
  const [formError, setFormError] = useState('')

  const visibleEmployees = useMemo(() => {
    const term = search.trim().toLowerCase()
    return employees.filter((employee) => {
      const matchesDepartment = departmentFilter === 'All departments' || employee.department === departmentFilter
      const matchesSearch = !term || [
        employee.employeeId,
        employee.name,
        employee.department,
        employee.gender,
        employee.phone,
        employee.localAddress,
        employee.permanentAddress,
      ]
        .some((value) => value.toLowerCase().includes(term))
      return matchesDepartment && matchesSearch
    })
  }, [employees, search, departmentFilter])

  function openAddForm() {
    setEditingId(null)
    setForm(emptyEmployee)
    setFormError('')
    setFormOpen(true)
  }

  function openEditForm(employee) {
    setEditingId(employee.id)
    setForm({
      employeeId: employee.employeeId,
      name: employee.name,
      department: employee.department,
      gender: employee.gender,
      phone: employee.phone,
      localAddress: employee.localAddress,
      permanentAddress: employee.permanentAddress,
    })
    setFormError('')
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyEmployee)
    setFormError('')
  }

  function saveEmployee(event) {
    event.preventDefault()
    const employeeId = form.employeeId.trim()
    if (!employeeId || !form.name.trim() || !form.gender || !form.phone.trim()
      || !form.localAddress.trim() || !form.permanentAddress.trim()) {
      setFormError('Complete every employee detail before saving.')
      return
    }
    const idInUse = employees.some((employee) => (
      employee.employeeId.toLowerCase() === employeeId.toLowerCase() && employee.id !== editingId
    ))
    if (idInUse) {
      setFormError('That employee ID is already in use.')
      return
    }

    const updatedEmployee = {
      id: editingId ?? Date.now(),
      employeeId,
      name: form.name.trim(),
      department: form.department,
      gender: form.gender,
      phone: form.phone.trim(),
      localAddress: form.localAddress.trim(),
      permanentAddress: form.permanentAddress.trim(),
    }
    setEmployees((current) => editingId
      ? current.map((employee) => employee.id === editingId ? updatedEmployee : employee)
      : [updatedEmployee, ...current])
    closeForm()
  }

  function removeEmployee(id) {
    setEmployees((current) => current.filter((employee) => employee.id !== id))
  }

  return (
    <main className="assignment-workspace">
      <header className="workspace-heading">
        <div>
          <p className="workspace-kicker">ASSIGNMENT 03 · PEOPLE OPERATIONS</p>
          <h1>Employee directory</h1>
          <p className="workspace-description">Keep your team details organized, searchable, and up to date.</p>
        </div>
        <span className="workspace-badge"><span aria-hidden="true">▦</span> Directory</span>
      </header>

      <section className="workspace-summary" aria-label="Directory summary">
        <div className="summary-icon" aria-hidden="true">♙</div>
        <div>
          <span className="summary-label">TEAM SIZE</span>
          <strong>{employees.length}</strong>
          <span className="summary-caption">{employees.length === 1 ? 'employee' : 'employees'} in your directory</span>
        </div>
        <div className="summary-side-note">A thoughtful team starts with knowing one another.</div>
      </section>

      <section className="workspace-panel" aria-labelledby="directory-title">
        <div className="panel-heading">
          <div>
            <h2 id="directory-title">Your people</h2>
            <p>{visibleEmployees.length} of {employees.length} {employees.length === 1 ? 'person' : 'people'} shown</p>
          </div>
          <button className="primary-button" type="button" onClick={openAddForm}>＋ Add employee</button>
        </div>

        <div className="directory-tools">
          <label className="field-control search-control">
            <span className="visually-hidden">Search employees</span>
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search name, ID, department, phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="field-control filter-control">
            <span className="visually-hidden">Filter by department</span>
            <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
              <option>All departments</option>
              {departments.map((department) => <option key={department}>{department}</option>)}
            </select>
          </label>
        </div>

        {formOpen && (
          <form className="employee-form" onSubmit={saveEmployee}>
            <div className="form-heading">
              <h3>{editingId ? 'Edit employee' : 'Add an employee'}</h3>
              <button className="text-button" type="button" onClick={closeForm}>Cancel</button>
            </div>
            <div className="employee-form-grid">
              <label className="form-field">
                <span>Employee ID</span>
                <input
                  autoFocus
                  required
                  maxLength="80"
                  value={form.employeeId}
                  onChange={(event) => setForm({ ...form, employeeId: event.target.value })}
                  placeholder="e.g. F-1007"
                />
              </label>
              <label className="form-field">
                <span>Full name</span>
                <input
                  required
                  maxLength="80"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="e.g. Jamie Rivera"
                />
              </label>
              <label className="form-field">
                <span>Department name</span>
                <select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
                  {departments.map((department) => <option key={department}>{department}</option>)}
                </select>
              </label>
              <label className="form-field">
                <span>Gender</span>
                <select required value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
                  <option value="">Select gender</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Non-binary</option>
                  <option>Prefer not to say</option>
                </select>
              </label>
              <label className="form-field">
                <span>Phone number</span>
                <input required type="tel" maxLength="30" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="e.g. 555-0107" />
              </label>
              <label className="form-field">
                <span>Local address</span>
                <input required maxLength="160" value={form.localAddress} onChange={(event) => setForm({ ...form, localAddress: event.target.value })} placeholder="Current address" />
              </label>
              <label className="form-field">
                <span>Permanent address</span>
                <input required maxLength="160" value={form.permanentAddress} onChange={(event) => setForm({ ...form, permanentAddress: event.target.value })} placeholder="Permanent address" />
              </label>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="form-actions">
              <button className="secondary-button" type="button" onClick={closeForm}>Cancel</button>
              <button className="primary-button" type="submit">{editingId ? 'Save changes' : 'Add to directory'}</button>
            </div>
          </form>
        )}

        {visibleEmployees.length ? (
          <div className="employee-list">
            {visibleEmployees.map((employee) => (
              <article className="employee-row" key={employee.id}>
                <div className="employee-avatar" aria-hidden="true">
                  {employee.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
                </div>
                <div className="employee-identity">
                  <strong>{employee.name}</strong>
                  <span>{employee.employeeId} · {employee.gender} · {employee.phone}</span>
                </div>
                <div className="employee-role">
                  <strong>{employee.department}</strong>
                  <span>Local: {employee.localAddress}</span>
                  <span>Permanent: {employee.permanentAddress}</span>
                </div>
                <div className="employee-actions">
                  <button className="icon-button" type="button" onClick={() => openEditForm(employee)} aria-label={`Edit ${employee.name}`}>Edit</button>
                  <button className="icon-button delete-button" type="button" onClick={() => removeEmployee(employee.id)} aria-label={`Remove ${employee.name}`}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true">⌕</span>
            <strong>No employees found</strong>
            <p>Try a different search or department, or add someone new.</p>
            {(search || departmentFilter !== 'All departments') && (
              <button className="text-button" type="button" onClick={() => { setSearch(''); setDepartmentFilter('All departments') }}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

export default Assignment3
