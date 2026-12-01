import assert from 'node:assert/strict'
import test from 'node:test'
import { configureStore } from '@reduxjs/toolkit'
import {
  attendanceActions,
  attendanceReducer,
  cartActions,
  cartReducer,
  fetchProducts,
  productsReducer,
  saveAttendance,
  selectCartSummary,
  selectFilteredProducts,
  selectFilteredReports,
  selectStudentAttendance,
  studentActions,
  studentsReducer,
} from '../src/state.js'

const product = {
  id: 21,
  title: 'Everyday Tote',
  category: 'accessories',
  description: 'A practical canvas tote.',
  price: 25,
  rating: { rate: 4.5, count: 10 },
}

test('product thunk stores normalized products and exposes filtered results', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: true, json: async () => [product] })
  try {
    const testStore = configureStore({ reducer: { products: productsReducer } })
    const result = await testStore.dispatch(fetchProducts())
    assert.equal(result.meta.requestStatus, 'fulfilled')
    assert.equal(testStore.getState().products.entities[product.id].title, product.title)
    const state = {
      products: testStore.getState().products,
      preferences: { search: 'tote', category: 'accessories', sort: 'featured' },
    }
    assert.deepEqual(selectFilteredProducts(state).map((item) => item.id), [product.id])
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('product thunk reports network failures in rejected state', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => { throw new Error('offline') }
  try {
    const testStore = configureStore({ reducer: { products: productsReducer } })
    const result = await testStore.dispatch(fetchProducts())
    assert.equal(result.meta.requestStatus, 'rejected')
    assert.equal(testStore.getState().products.status, 'failed')
    assert.equal(testStore.getState().products.error, 'offline')
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('cart quantities, coupon, tax, and total are derived from normalized items', () => {
  let cart = cartReducer(undefined, { type: 'init' })
  cart = cartReducer(cart, cartActions.addToCart(product))
  cart = cartReducer(cart, cartActions.addToCart(product))
  cart = cartReducer(cart, cartActions.applyCoupon('save10'))
  const summary = selectCartSummary({ cart })
  assert.equal(summary.itemCount, 2)
  assert.equal(summary.subtotal, 50)
  assert.equal(summary.discount, 5)
  assert.equal(summary.tax, 3.6)
  assert.equal(summary.total, 48.6)
})

test('attendance updates the existing student-subject-date entry instead of duplicating it', () => {
  const student = { id: 'STU-1', name: 'Avery', department: 'Computer Science', semester: '4', section: 'A', email: 'avery@example.edu' }
  let state = attendanceReducer(undefined, { type: 'init' })
  const record = { studentId: student.id, subject: 'Data Structures', date: '2026-11-28', status: 'A', isLate: false }
  state = attendanceReducer(state, attendanceActions.markAttendance(record))
  state = attendanceReducer(state, attendanceActions.markAttendance({ ...record, status: 'P', isLate: true }))
  assert.equal(state.records.length, 1)
  assert.equal(state.records[0].status, 'P')
  assert.equal(state.records[0].isLate, true)

  const selectorState = {
    students: { records: [student] },
    attendance: state,
    attendanceFilters: { threshold: 45 },
  }
  assert.equal(selectStudentAttendance(selectorState)[0].percentage, 100)
  assert.equal(selectStudentAttendance(selectorState)[0].belowThreshold, false)
})

test('attendance save thunk reports success and rejects an empty save', async () => {
  const testStore = configureStore({ reducer: { attendance: attendanceReducer } })
  const saved = await testStore.dispatch(saveAttendance([{ studentId: 'STU-1', subject: 'Data Structures', date: '2026-11-28', status: 'P' }]))
  assert.equal(saved.meta.requestStatus, 'fulfilled')
  assert.equal(testStore.getState().attendance.status, 'saved')

  const empty = await testStore.dispatch(saveAttendance([]))
  assert.equal(empty.meta.requestStatus, 'rejected')
  assert.equal(testStore.getState().attendance.status, 'failed')
  assert.match(testStore.getState().attendance.error, /at least one student/)
})

test('student management and report selectors respect semester filters', () => {
  const first = { id: 'STU-1', name: 'Avery', department: 'Computer Science', semester: '4', section: 'A', email: 'avery@example.edu' }
  const second = { id: 'STU-2', name: 'Jordan', department: 'Computer Science', semester: '6', section: 'A', email: 'jordan@example.edu' }
  let students = studentsReducer(undefined, { type: 'init' })
  students = studentsReducer(students, studentActions.addStudent(first))
  students = studentsReducer(students, studentActions.addStudent(second))
  let attendance = attendanceReducer(undefined, { type: 'init' })
  attendance = attendanceReducer(attendance, attendanceActions.markAttendance({ studentId: first.id, subject: 'Data Structures', date: '2026-11-28', status: 'P' }))
  attendance = attendanceReducer(attendance, attendanceActions.markAttendance({ studentId: second.id, subject: 'Data Structures', date: '2026-11-28', status: 'A' }))
  const filters = {
    query: '',
    department: 'All departments',
    semester: '4',
    section: 'A',
    threshold: 45,
    reportStudent: 'All students',
    reportSubject: 'All subjects',
    reportSemester: '4',
    reportFrom: '',
    reportTo: '',
  }
  const state = { students, attendance, attendanceFilters: filters }
  assert.deepEqual(selectFilteredReports(state).map((record) => record.studentId), [first.id])
})
