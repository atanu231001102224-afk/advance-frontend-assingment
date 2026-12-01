import {
  configureStore,
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit'

const STORAGE_KEY = 'studyspace-redux-state'
const TODAY = new Date().toISOString().slice(0, 10)

const starterStudents = [
  { id: 'STU-1001', name: 'Avery Morgan', department: 'Computer Science', semester: '4', section: 'A', email: 'avery.morgan@example.edu' },
  { id: 'STU-1002', name: 'Jordan Lee', department: 'Computer Science', semester: '4', section: 'A', email: 'jordan.lee@example.edu' },
  { id: 'STU-1003', name: 'Riley Chen', department: 'Information Technology', semester: '4', section: 'A', email: 'riley.chen@example.edu' },
  { id: 'STU-1004', name: 'Casey Patel', department: 'Computer Science', semester: '4', section: 'B', email: 'casey.patel@example.edu' },
  { id: 'STU-1005', name: 'Taylor Brooks', department: 'Electronics', semester: '6', section: 'A', email: 'taylor.brooks@example.edu' },
  { id: 'STU-1006', name: 'Morgan Diaz', department: 'Information Technology', semester: '6', section: 'B', email: 'morgan.diaz@example.edu' },
]

function readPersistedState() {
  if (typeof window === 'undefined') return {}
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return {}
    const parsed = JSON.parse(saved)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (error) {
    console.error('Unable to restore the saved application state.', error)
    return {}
  }
}

const persistedState = readPersistedState()
const productAdapter = createEntityAdapter()

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (_, { rejectWithValue }) => {
  try {
    const response = await fetch('https://fakestoreapi.com/products')
    if (!response.ok) throw new Error(`Product service returned ${response.status}.`)
    const products = await response.json()
    if (!Array.isArray(products)) throw new Error('The product service returned an invalid response.')
    return products
  } catch (error) {
    return rejectWithValue(error.message || 'Products could not be loaded.')
  }
})

const productsSlice = createSlice({
  name: 'products',
  initialState: productAdapter.getInitialState({ status: 'idle', error: null }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        productAdapter.setAll(state, action.payload)
        state.status = 'succeeded'
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message || 'Products could not be loaded.'
      })
  },
})

export const productsReducer = productsSlice.reducer
const productSelectors = productAdapter.getSelectors((state) => state.products)
export const selectAllProducts = productSelectors.selectAll
export const selectProductById = productSelectors.selectById
export const selectFilteredProducts = createSelector(
  [selectAllProducts, (state) => state.preferences],
  (products, preferences) => {
    const query = preferences.search.trim().toLowerCase()
    const filtered = products.filter((product) =>
      (preferences.category === 'All categories' || product.category === preferences.category) &&
      (!query || `${product.title} ${product.description} ${product.category}`.toLowerCase().includes(query)),
    )
    return filtered.sort((a, b) => {
      if (preferences.sort === 'price-low') return a.price - b.price
      if (preferences.sort === 'price-high') return b.price - a.price
      if (preferences.sort === 'rating') return b.rating.rate - a.rating.rate
      return a.title.localeCompare(b.title)
    })
  },
)

export const login = createAsyncThunk('auth/login', async ({ email }, { rejectWithValue }) => {
  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail || !normalizedEmail.includes('@')) return rejectWithValue('Enter a valid email address.')
  await new Promise((resolve) => setTimeout(resolve, 300))
  const name = normalizedEmail.split('@')[0].split(/[._-]/).filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join(' ')
  return { email: normalizedEmail, name: name || 'Shopper' }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null },
  reducers: {
    logout(state) {
      state.user = null
      state.error = null
      state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message
      })
  },
})

export const authActions = authSlice.actions

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: persistedState.cart?.items || [], coupon: persistedState.cart?.coupon || '' },
  reducers: {
    addToCart(state, action) {
      const item = state.items.find((entry) => entry.product.id === action.payload.id)
      if (item) item.quantity += 1
      else state.items.push({ product: action.payload, quantity: 1 })
    },
    setCartQuantity(state, action) {
      const item = state.items.find((entry) => entry.product.id === action.payload.id)
      if (!item) return
      if (action.payload.quantity <= 0) state.items = state.items.filter((entry) => entry.product.id !== action.payload.id)
      else item.quantity = action.payload.quantity
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((entry) => entry.product.id !== action.payload)
    },
    applyCoupon(state, action) {
      state.coupon = action.payload.trim().toUpperCase()
    },
    clearCoupon(state) {
      state.coupon = ''
    },
    clearCart(state) {
      state.items = []
      state.coupon = ''
    },
  },
})

export const cartActions = cartSlice.actions
export const cartReducer = cartSlice.reducer
export const selectCartItems = (state) => state.cart.items
export const selectCartSummary = createSelector([selectCartItems, (state) => state.cart.coupon], (items, coupon) => {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const discount = coupon === 'SAVE10' ? subtotal * 0.1 : 0
  const tax = (subtotal - discount) * 0.08
  return { subtotal, discount, tax, total: subtotal - discount + tax, itemCount: items.reduce((sum, item) => sum + item.quantity, 0) }
})

export const placeOrder = createAsyncThunk('orders/placeOrder', async (order, { rejectWithValue }) => {
  if (!order.items.length) return rejectWithValue('Your cart is empty.')
  await new Promise((resolve) => setTimeout(resolve, 450))
  return {
    id: `ORD-${Date.now().toString().slice(-8)}`,
    placedAt: new Date().toISOString(),
    customer: order.customer,
    items: order.items,
    totals: order.totals,
  }
})

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { history: persistedState.orders?.history || [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.history.unshift(action.payload)
        state.status = 'succeeded'
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message
      })
  },
})

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: {
    search: persistedState.preferences?.search || '',
    category: persistedState.preferences?.category || 'All categories',
    sort: persistedState.preferences?.sort || 'featured',
  },
  reducers: {
    setPreference(state, action) {
      state[action.payload.key] = action.payload.value
    },
  },
})

export const preferenceActions = preferencesSlice.actions

const studentsSlice = createSlice({
  name: 'students',
  initialState: { records: persistedState.students?.records || starterStudents },
  reducers: {
    addStudent(state, action) {
      state.records.push(action.payload)
    },
    updateStudent(state, action) {
      const index = state.records.findIndex((student) => student.id === action.payload.id)
      if (index !== -1) state.records[index] = action.payload
    },
    deleteStudent(state, action) {
      state.records = state.records.filter((student) => student.id !== action.payload)
    },
  },
})

export const studentActions = studentsSlice.actions
export const studentsReducer = studentsSlice.reducer

export const saveAttendance = createAsyncThunk('attendance/save', async (records, { rejectWithValue }) => {
  if (!records.length) return rejectWithValue('Mark at least one student before saving attendance.')
  await new Promise((resolve) => setTimeout(resolve, 350))
  return { savedAt: new Date().toISOString(), count: records.length }
})

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: { records: persistedState.attendance?.records || [], status: 'idle', error: null, savedAt: null },
  reducers: {
    markAttendance(state, action) {
      const record = action.payload
      const existing = state.records.find((entry) =>
        entry.studentId === record.studentId && entry.subject === record.subject && entry.date === record.date,
      )
      if (existing) {
        existing.status = record.status
        existing.isLate = Boolean(record.isLate)
      } else {
        state.records.push({ ...record, isLate: Boolean(record.isLate) })
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendance.pending, (state) => {
        state.status = 'saving'
        state.error = null
      })
      .addCase(saveAttendance.fulfilled, (state, action) => {
        state.status = 'saved'
        state.savedAt = action.payload.savedAt
      })
      .addCase(saveAttendance.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message
      })
  },
})

export const attendanceActions = attendanceSlice.actions
export const attendanceReducer = attendanceSlice.reducer

const attendanceFiltersSlice = createSlice({
  name: 'attendanceFilters',
  initialState: {
    query: '',
    department: 'All departments',
    semester: '4',
    section: 'A',
    subject: 'Data Structures',
    date: persistedState.attendanceFilters?.date || TODAY,
    threshold: persistedState.attendanceFilters?.threshold ?? 45,
    reportStudent: 'All students',
    reportSubject: 'All subjects',
    reportSemester: 'All semesters',
    reportFrom: '',
    reportTo: '',
  },
  reducers: {
    setAttendanceFilter(state, action) {
      state[action.payload.key] = action.payload.value
    },
  },
})

export const attendanceFilterActions = attendanceFiltersSlice.actions

const selectStudents = (state) => state.students.records
const selectAttendanceRecords = (state) => state.attendance.records
const selectAttendanceFilters = (state) => state.attendanceFilters

export const selectFilteredStudents = createSelector(
  [selectStudents, selectAttendanceFilters],
  (students, filters) => students.filter((student) =>
    (filters.department === 'All departments' || student.department === filters.department) &&
    (student.semester === filters.semester) &&
    (student.section === filters.section) &&
    (!filters.query || `${student.id} ${student.name} ${student.email}`.toLowerCase().includes(filters.query.trim().toLowerCase())),
  ),
)

export const selectClassStudents = createSelector(
  [selectStudents, selectAttendanceFilters],
  (students, filters) => students.filter((student) => student.semester === filters.semester && student.section === filters.section),
)

export const selectAttendanceStats = createSelector(
  [selectClassStudents, selectAttendanceRecords, selectAttendanceFilters],
  (students, records, filters) => {
    const classIds = new Set(students.map((student) => student.id))
    const todayRecords = records.filter((record) =>
      record.date === filters.date && record.subject === filters.subject && classIds.has(record.studentId),
    )
    return {
      total: students.length,
      marked: todayRecords.length,
      present: todayRecords.filter((record) => record.status === 'P').length,
      absent: todayRecords.filter((record) => record.status === 'A').length,
      internship: todayRecords.filter((record) => record.status === 'PL').length,
      engagement: todayRecords.filter((record) => record.status === 'E').length,
      late: todayRecords.filter((record) => record.isLate).length,
    }
  },
)

export const selectStudentAttendance = createSelector(
  [selectStudents, selectAttendanceRecords, selectAttendanceFilters],
  (students, records, filters) => students.map((student) => {
    const studentRecords = records.filter((record) => record.studentId === student.id)
    const attended = studentRecords.filter((record) => record.status === 'P' || record.status === 'PL' || record.status === 'E').length
    return {
      ...student,
      totalClasses: studentRecords.length,
      attended,
      percentage: studentRecords.length ? Math.round((attended / studentRecords.length) * 100) : 0,
      belowThreshold: studentRecords.length > 0 && (attended / studentRecords.length) * 100 < Number(filters.threshold),
    }
  }),
)

export const selectFilteredReports = createSelector(
  [selectStudents, selectAttendanceRecords, selectAttendanceFilters],
  (students, records, filters) => {
    const studentById = new Map(students.map((student) => [student.id, student]))
    return records.filter((record) => {
      const student = studentById.get(record.studentId)
      if (!student) return false
      return (filters.reportStudent === 'All students' || student.id === filters.reportStudent) &&
        (filters.reportSubject === 'All subjects' || record.subject === filters.reportSubject) &&
        (filters.reportSemester === 'All semesters' || student.semester === filters.reportSemester) &&
        (!filters.reportFrom || record.date >= filters.reportFrom) &&
        (!filters.reportTo || record.date <= filters.reportTo)
    }).map((record) => ({ ...record, student: studentById.get(record.studentId) }))
  },
)

function actionAnalyticsMiddleware() {
  return (next) => (action) => {
    const result = next(action)
    if (typeof action.type === 'string') console.info(`[Redux] ${action.type}`)
    return result
  }
}

function persistenceMiddleware({ getState }) {
  return (next) => (action) => {
    const result = next(action)
    if (typeof window !== 'undefined') {
      const state = getState()
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          cart: state.cart,
          preferences: state.preferences,
          students: state.students,
          attendance: state.attendance,
          attendanceFilters: state.attendanceFilters,
          orders: state.orders,
        }))
      } catch (error) {
        console.error('Unable to persist the application state.', error)
      }
    }
    return result
  }
}

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authSlice.reducer,
    orders: ordersSlice.reducer,
    preferences: preferencesSlice.reducer,
    students: studentsReducer,
    attendance: attendanceReducer,
    attendanceFilters: attendanceFiltersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(actionAnalyticsMiddleware, persistenceMiddleware),
})
