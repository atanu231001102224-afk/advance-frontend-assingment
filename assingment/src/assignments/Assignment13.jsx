import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  attendanceActions,
  attendanceFilterActions,
  saveAttendance,
  selectAttendanceStats,
  selectClassStudents,
  selectFilteredReports,
  selectFilteredStudents,
  selectStudentAttendance,
  studentActions,
} from '../state.js'
import './Assignment13.css'

const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics']
const SUBJECTS = ['Data Structures', 'Database Systems', 'Web Development', 'Computer Networks']
const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8']
const SECTIONS = ['A', 'B', 'C']
const STATUS_OPTIONS = [
  { value: 'P', label: 'Present' },
  { value: 'A', label: 'Absent' },
  { value: 'PL', label: 'Internship placed' },
  { value: 'E', label: 'Official engagement' },
]

const emptyStudent = { id: '', name: '', department: DEPARTMENTS[0], semester: '4', section: 'A', email: '' }
const dateForInput = (date) => new Date(date).toISOString().slice(0, 10)

function Assignment13({ onBack }) {
  const dispatch = useDispatch()
  const students = useSelector(selectFilteredStudents)
  const allStudents = useSelector((state) => state.students.records)
  const classStudents = useSelector(selectClassStudents)
  const studentAttendance = useSelector(selectStudentAttendance)
  const attendanceStats = useSelector(selectAttendanceStats)
  const reports = useSelector(selectFilteredReports)
  const filters = useSelector((state) => state.attendanceFilters)
  const attendanceRecords = useSelector((state) => state.attendance.records)
  const saveStatus = useSelector((state) => state.attendance.status)
  const saveError = useSelector((state) => state.attendance.error)
  const savedAt = useSelector((state) => state.attendance.savedAt)
  const [form, setForm] = useState(emptyStudent)
  const [formError, setFormError] = useState('')
  const [reportMode, setReportMode] = useState('daily')

  const currentRecords = useMemo(() => attendanceRecords.filter((record) =>
    record.date === filters.date && record.subject === filters.subject && classStudents.some((student) => student.id === record.studentId),
  ), [attendanceRecords, filters.date, filters.subject, classStudents])
  const currentByStudent = useMemo(() => new Map(currentRecords.map((record) => [record.studentId, record])), [currentRecords])
  const attendancePercentageById = useMemo(() => new Map(studentAttendance.map((student) => [student.id, student.percentage])), [studentAttendance])

  const updateFilter = (key, value) => dispatch(attendanceFilterActions.setAttendanceFilter({ key, value }))

  const editStudent = (student) => {
    setForm({ ...student, editingId: student.id })
    setFormError('')
    document.getElementById('a13-student-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const submitStudent = (event) => {
    event.preventDefault()
    const { editingId, ...formValues } = form
    const student = { ...formValues, id: form.id.trim().toUpperCase(), name: form.name.trim(), email: form.email.trim() }
    if (!student.id || !student.name || !student.email) {
      setFormError('Complete every field before saving this student.')
      return
    }
    const duplicate = allStudents.some((item) => item.id === student.id && item.id !== editingId)
    if (duplicate) {
      setFormError('That student ID is already in use.')
      return
    }
    if (editingId) {
      dispatch(studentActions.updateStudent(student))
    } else {
      dispatch(studentActions.addStudent(student))
    }
    setForm(emptyStudent)
    setFormError('')
  }

  const markStudent = (studentId, status, isLate = false) => {
    dispatch(attendanceActions.markAttendance({
      studentId,
      subject: filters.subject,
      date: filters.date,
      status,
      isLate,
    }))
  }

  const saveCurrentAttendance = () => {
    dispatch(saveAttendance(currentRecords))
  }

  const reportChart = useMemo(() => {
    const groups = new Map()
    for (const record of reports) {
      const date = new Date(`${record.date}T12:00:00`)
      const key = reportMode === 'monthly'
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : record.date
      const label = reportMode === 'monthly'
        ? date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      const group = groups.get(key) || { label, present: 0, absent: 0 }
      if (record.status === 'A') group.absent += 1
      else group.present += 1
      groups.set(key, group)
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, group]) => group)
  }, [reports, reportMode])

  const downloadCsv = () => {
    const headers = ['Date', 'Student ID', 'Student name', 'Department', 'Semester', 'Section', 'Subject', 'Status', 'Late']
    const rows = reports.map((record) => [
      record.date,
      record.studentId,
      record.student.name,
      record.student.department,
      record.student.semester,
      record.student.section,
      record.subject,
      STATUS_OPTIONS.find((item) => item.value === record.status)?.label || record.status,
      record.isLate ? 'Yes' : 'No',
    ])
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `attendance-report-${dateForInput(new Date())}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="a13-workspace">
      <header className="a13-header">
        <div className="a13-crumb">
          {onBack && <button type="button" className="a13-back" onClick={onBack} aria-label="Back to assignments">←</button>}
          <span>Workspace</span><span className="a13-divider">/</span><span>Assignment 13</span>
        </div>
        <span className="a13-live"><i /> CENTRAL ATTENDANCE RECORD</span>
      </header>

      <div className="a13-main">
        <section className="a13-hero">
          <div>
            <div className="a13-eyebrow"><span /> ASSIGNMENT 13 · REDUX TOOLKIT</div>
            <h1>Every day<br />adds <em>up.</em></h1>
            <p>A thoughtful view of the people, patterns, and progress in every classroom.</p>
          </div>
          <div className="a13-hero-mark" aria-hidden="true"><span>✓</span><i /><b>01 — 08</b></div>
        </section>

        <section className="a13-class-bar" aria-label="Selected class">
          <div className="a13-class-title"><span className="a13-section-label">CLASS REGISTER</span><strong>Set the room.</strong></div>
          <label><span>Date</span><input type="date" value={filters.date} onChange={(event) => updateFilter('date', event.target.value)} /></label>
          <label><span>Subject</span><select value={filters.subject} onChange={(event) => updateFilter('subject', event.target.value)}>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
          <label><span>Semester</span><select value={filters.semester} onChange={(event) => updateFilter('semester', event.target.value)}>{SEMESTERS.map((semester) => <option key={semester} value={semester}>Semester {semester}</option>)}</select></label>
          <label><span>Section</span><select value={filters.section} onChange={(event) => updateFilter('section', event.target.value)}>{SECTIONS.map((section) => <option key={section}>{section}</option>)}</select></label>
        </section>

        <section className="a13-metrics" aria-label="Attendance summary">
          <article><span className="a13-metric-icon">◎</span><span>Students in class</span><strong>{attendanceStats.total}</strong><small>Semester {filters.semester} · Section {filters.section}</small></article>
          <article><span className="a13-metric-icon present">✓</span><span>Present</span><strong>{attendanceStats.present}</strong><small>Marked present today</small></article>
          <article><span className="a13-metric-icon absent">×</span><span>Absent</span><strong>{attendanceStats.absent}</strong><small>Marked absent today</small></article>
          <article><span className="a13-metric-icon late">◷</span><span>Late arrivals</span><strong>{attendanceStats.late}</strong><small>Present with late flag</small></article>
        </section>

        <section className="a13-content-grid">
          <article className="a13-panel a13-register">
            <div className="a13-panel-heading">
              <div><span className="a13-section-label">TODAY’S REGISTER</span><h2>Mark attendance.</h2><p>{attendanceStats.marked} of {attendanceStats.total} students recorded</p></div>
              <button type="button" className="a13-save-button" onClick={saveCurrentAttendance} disabled={!currentRecords.length || saveStatus === 'saving'}>{saveStatus === 'saving' ? 'Saving…' : 'Save attendance'} <span>↗</span></button>
            </div>
            <div className="a13-mark-list">
              {classStudents.map((student) => {
                const record = currentByStudent.get(student.id)
                return (
                  <div className="a13-mark-row" key={student.id}>
                    <span className="a13-student-initial">{student.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                    <div className="a13-mark-identity"><strong>{student.name}</strong><span>{student.id} · {student.department}</span></div>
                    <label className="a13-status-select"><span className="a13-visually-hidden">Attendance for {student.name}</span><select value={record?.status || ''} onChange={(event) => event.target.value && markStudent(student.id, event.target.value, false)}><option value="">Not marked</option>{STATUS_OPTIONS.map((status) => <option key={status.value} value={status.value}>{status.value} · {status.label}</option>)}</select></label>
                    <label className="a13-late-toggle"><input type="checkbox" checked={Boolean(record?.isLate)} disabled={!record || record.status !== 'P'} onChange={(event) => markStudent(student.id, record?.status || 'P', event.target.checked)} /><span>Late</span></label>
                  </div>
                )
              })}
              {!classStudents.length && <div className="a13-empty">No students are registered for this semester and section.</div>}
            </div>
            <div className="a13-register-footer">
            <span><i className="a13-present-dot" /> P {attendanceStats.present} <i className="a13-absent-dot" /> A {attendanceStats.absent} <i className="a13-excused-dot" /> PL {attendanceStats.internship} · E {attendanceStats.engagement}</span>
              <span>{savedAt ? `Last saved ${new Date(savedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Changes are held in the shared store'}</span>
            </div>
            {saveError && <p className="a13-error" role="alert">{saveError}</p>}
            {saveStatus === 'saved' && <p className="a13-success" role="status">Attendance saved successfully.</p>}
          </article>

          <article className="a13-panel a13-directory">
            <div className="a13-panel-heading">
              <div><span className="a13-section-label">YOUR ROSTER</span><h2>Student directory.</h2><p>Search, filter, and care for your class list.</p></div>
              <span className="a13-student-count">{students.length} shown</span>
            </div>
            <div className="a13-directory-filters">
              <label className="a13-directory-search"><span>⌕</span><input value={filters.query} onChange={(event) => updateFilter('query', event.target.value)} placeholder="Search name or student ID" aria-label="Search students by name or ID" /></label>
              <label><span className="a13-visually-hidden">Filter by department</span><select value={filters.department} onChange={(event) => updateFilter('department', event.target.value)}><option>All departments</option>{DEPARTMENTS.map((department) => <option key={department}>{department}</option>)}</select></label>
            </div>
            <div className="a13-directory-list">
              {students.map((student) => (
                <article className="a13-directory-row" key={student.id}>
                  <span className="a13-student-initial">{student.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                  <div className="a13-directory-identity"><strong>{student.name}</strong><span>{student.id} · Semester {student.semester} · Section {student.section}</span><a href={`mailto:${student.email}`}>{student.email}</a></div>
                  <div className="a13-student-progress"><span className={attendancePercentageById.get(student.id) < Number(filters.threshold) ? 'below' : ''}>{attendancePercentageById.get(student.id) || 0}%</span><small>attendance</small></div>
                  <div className="a13-row-actions"><button type="button" onClick={() => editStudent(student)} aria-label={`Edit ${student.name}`}>Edit</button><button type="button" className="delete" onClick={() => dispatch(studentActions.deleteStudent(student.id))} aria-label={`Delete ${student.name}`}>Delete</button></div>
                </article>
              ))}
              {!students.length && <div className="a13-empty">No students match these filters.</div>}
            </div>
            <form id="a13-student-form" className="a13-student-form" onSubmit={submitStudent}>
              <div className="a13-form-heading"><div><span className="a13-section-label">ROSTER MANAGEMENT</span><h3>{form.editingId ? 'Edit student details' : 'Add a student'}</h3></div>{form.editingId && <button type="button" onClick={() => { setForm(emptyStudent); setFormError('') }}>Cancel edit</button>}</div>
              <div className="a13-form-grid">
                <label><span>Student ID</span><input required value={form.id} disabled={Boolean(form.editingId)} onChange={(event) => setForm({ ...form, id: event.target.value })} placeholder="STU-1007" /></label>
                <label><span>Full name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Student name" /></label>
                <label><span>Department</span><select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>{DEPARTMENTS.map((department) => <option key={department}>{department}</option>)}</select></label>
                <label><span>Semester</span><select value={form.semester} onChange={(event) => setForm({ ...form, semester: event.target.value })}>{SEMESTERS.map((semester) => <option key={semester} value={semester}>{semester}</option>)}</select></label>
                <label><span>Section</span><select value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })}>{SECTIONS.map((section) => <option key={section}>{section}</option>)}</select></label>
                <label><span>Email address</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="student@example.edu" /></label>
              </div>
              {formError && <p className="a13-error" role="alert">{formError}</p>}
              <button type="submit" className="a13-primary-button">{form.editingId ? 'Save changes' : 'Add to roster'} <span>＋</span></button>
            </form>
          </article>
        </section>

        <section className="a13-report-panel">
          <div className="a13-report-top">
            <div><span className="a13-section-label">THE LONG VIEW</span><h2>Attendance reports.</h2><p>Explore daily and monthly patterns, then take your records with you.</p></div>
            <button type="button" className="a13-export" onClick={downloadCsv} disabled={!reports.length}><span>↓</span> Export CSV</button>
          </div>
          <div className="a13-report-filters">
            <label><span>Student</span><select value={filters.reportStudent} onChange={(event) => updateFilter('reportStudent', event.target.value)}><option>All students</option>{allStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label>
            <label><span>Subject</span><select value={filters.reportSubject} onChange={(event) => updateFilter('reportSubject', event.target.value)}><option>All subjects</option>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
            <label><span>Semester</span><select value={filters.reportSemester} onChange={(event) => updateFilter('reportSemester', event.target.value)}><option>All semesters</option>{SEMESTERS.map((semester) => <option key={semester} value={semester}>Semester {semester}</option>)}</select></label>
            <label><span>From</span><input type="date" value={filters.reportFrom} onChange={(event) => updateFilter('reportFrom', event.target.value)} /></label>
            <label><span>To</span><input type="date" value={filters.reportTo} onChange={(event) => updateFilter('reportTo', event.target.value)} /></label>
            <label className="a13-threshold"><span>Attendance alert</span><div><input type="number" min="0" max="100" value={filters.threshold} onChange={(event) => updateFilter('threshold', Number(event.target.value))} /><b>%</b></div></label>
          </div>
          <div className="a13-report-grid">
            <div className="a13-report-chart">
              <div className="a13-chart-heading"><div><strong>Class attendance</strong><span>{reports.length} matching records</span></div><div className="a13-chart-toggle"><button type="button" className={reportMode === 'daily' ? 'active' : ''} onClick={() => setReportMode('daily')}>Daily</button><button type="button" className={reportMode === 'monthly' ? 'active' : ''} onClick={() => setReportMode('monthly')}>Monthly</button></div></div>
              {reportChart.length ? <div className="a13-chart" role="img" aria-label={`Attendance chart with ${reportChart.length} ${reportMode} periods`}><ResponsiveContainer width="100%" height="100%"><BarChart data={reportChart} margin={{ top: 8, right: 7, bottom: 0, left: -20 }}><CartesianGrid stroke="#edf0ea" vertical={false} /><XAxis dataKey="label" tick={{ fill: '#929b93', fontSize: 8 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: '#929b93', fontSize: 8 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="present" name="Present / excused" fill="#80977c" radius={[3, 3, 0, 0]} /><Bar dataKey="absent" name="Absent" fill="#c68d7e" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div> : <div className="a13-chart-empty">Attendance records will appear here as they are saved.</div>}
              <div className="a13-chart-legend"><span><i /> Present / excused</span><span><i /> Absent</span></div>
            </div>
            <div className="a13-report-table-wrap">
              <div className="a13-report-table-heading"><strong>Recent records</strong><span>{reports.length} total</span></div>
              <div className="a13-report-table-scroll"><table><thead><tr><th>DATE</th><th>STUDENT</th><th>SUBJECT</th><th>STATUS</th><th>RATE</th></tr></thead><tbody>
                {reports.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((record) => <tr key={`${record.studentId}-${record.subject}-${record.date}`}><td>{new Date(`${record.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td><td><strong>{record.student.name}</strong><small>{record.studentId}</small></td><td>{record.subject}</td><td><span className={`a13-status-badge status-${record.status.toLowerCase()}`}>{record.status}</span></td><td>{attendancePercentageById.get(record.studentId) || 0}%</td></tr>)}
              </tbody></table>{!reports.length && <div className="a13-empty">No reports match your filters.</div>}</div>
            </div>
          </div>
          <div className="a13-report-foot">
            <span>{studentAttendance.filter((student) => student.belowThreshold).length} students are below the {filters.threshold}% attendance threshold.</span>
            <span>Present, internship placement, and official engagement count toward attendance.</span>
          </div>
        </section>

        <footer className="a13-footer"><span>STUDYSPACE · ASSIGNMENT 13</span><span>Every student, seen <b>✳</b></span></footer>
      </div>
    </main>
  )
}

export default Assignment13
