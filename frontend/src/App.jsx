import { useEffect, useState } from 'react'
import axios from 'axios'

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Receipt,
  BarChart3,
  Gem,
  LogOut,
  Menu,
  Bell,
  TrendingUp,
  IndianRupee,
  Boxes,
  ArrowUpRight,
  Sun,
  Moon,
  RefreshCw,
  Coins,
  CalendarDays,
  Search,
  Printer,
  FileText,
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000/api/v1'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Inventory', icon: Package },
  { name: 'Purchases', icon: ShoppingCart },
  { name: 'Sales', icon: Receipt },
  { name: 'Billing', icon: IndianRupee },
  { name: 'Reports', icon: BarChart3 },
]

const formatCurrency = (value) => {
  const amount = Number(value || 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

const formatWeight = (value) => {
  const amount = Number(value || 0)
  return `${amount.toLocaleString('en-IN', { maximumFractionDigits: 3 })} g`
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Authentication
  const [token, setToken] = useState(() => localStorage.getItem('tachreque-token') || '')
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  // Theme
  const [theme, setTheme] = useState(() => localStorage.getItem('tachreque-theme') || 'light')
  const dark = theme === 'dark'

  // Dashboard
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  // Gold Price
  const [goldPrice, setGoldPrice] = useState(null)
  const [goldPriceLoading, setGoldPriceLoading] = useState(false)
  const [goldPriceError, setGoldPriceError] = useState('')

  // Inventory
  const [inventoryData, setInventoryData] = useState(null)
  const [inventoryLoading, setInventoryLoading] = useState(false)
  const [inventoryError, setInventoryError] = useState('')
  const [inventorySuccess, setInventorySuccess] = useState('')
  const [metalType, setMetalType] = useState('gold')
  const [openingWeight, setOpeningWeight] = useState('')
  const [stockSubmitting, setStockSubmitting] = useState(false)

  // Purchases
  const [purchases, setPurchases] = useState([])
  const [purchaseForm, setPurchaseForm] = useState({
    supplier_name: '',
    metal_type: 'gold',
    weight_grams: '',
    price_per_gram: '',
    notes: '',
  })
  const [purchaseLoading, setPurchaseLoading] = useState(false)
  const [purchaseSubmitting, setPurchaseSubmitting] = useState(false)
  const [purchaseError, setPurchaseError] = useState('')
  const [purchaseSuccess, setPurchaseSuccess] = useState('')

  // Sales
  const [sales, setSales] = useState([])
  const [salesLoading, setSalesLoading] = useState(false)
  const [saleSubmitting, setSaleSubmitting] = useState(false)
  const [salesError, setSalesError] = useState('')
  const [salesSuccess, setSalesSuccess] = useState('')
  const [saleForm, setSaleForm] = useState({
    customer_name: '',
    customer_phone: '',
    item_name: '',
    metal_type: 'gold',
    weight_grams: '',
    price_per_gram: '',
  })

  // Billing / invoices
  const [bills, setBills] = useState([])
  const [billsLoading, setBillsLoading] = useState(false)
  const [billsError, setBillsError] = useState('')
  const [invoiceSearch, setInvoiceSearch] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [invoiceLoading, setInvoiceLoading] = useState(false)

  // Reports
  const todayISO = new Date().toLocaleDateString('en-CA')
  const monthStartISO = `${todayISO.slice(0, 7)}-01`
  const [reportStartDate, setReportStartDate] = useState(monthStartISO)
  const [reportEndDate, setReportEndDate] = useState(todayISO)
  const [salesReport, setSalesReport] = useState(null)
  const [purchasesReport, setPurchasesReport] = useState(null)
  const [reportsLoading, setReportsLoading] = useState(false)
  const [reportsError, setReportsError] = useState('')

  useEffect(() => {
    localStorage.setItem('tachreque-theme', theme)
  }, [theme])

  const getAuthHeaders = () => {
    const savedToken = localStorage.getItem('tachreque-token')
    return savedToken ? { Authorization: `Bearer ${savedToken}` } : {}
  }

  const handleUnauthorized = () => {
    localStorage.removeItem('tachreque-token')
    setToken('')
    setDashboard(null)
    setInventoryData(null)
    setPurchases([])
    setSales([])
    setActivePage('Dashboard')
  }

  // Login
  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      setLoginLoading(true)
      setLoginError('')
      const response = await axios.post(`${API_URL}/auth/login`, {
        username: loginUsername,
        password: loginPassword,
      })
      const receivedToken = response.data.access_token
      if (!receivedToken) throw new Error('No authentication token received.')
      localStorage.setItem('tachreque-token', receivedToken)
      setToken(receivedToken)
      setLoginPassword('')
      setActivePage('Dashboard')
    } catch (error) {
      console.error('Login error:', error)
      setLoginError(error.response?.data?.detail || error.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('tachreque-token')
    setToken('')
    setDashboard(null)
    setInventoryData(null)
    setPurchases([])
    setSales([])
    setActivePage('Dashboard')
    setLoginUsername('')
    setLoginPassword('')
    setLoginError('')
    setApiError('')
    setInventoryError('')
    setPurchaseError('')
    setLoading(false)
  }

  // Dashboard API
  const fetchDashboard = async () => {
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setApiError('')
      const response = await axios.get(`${API_URL}/dashboard/summary`, {
        headers: getAuthHeaders(),
      })
      setDashboard(response.data)
    } catch (error) {
      console.error('Dashboard API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setApiError(error.response?.data?.detail || 'Unable to load dashboard data. Please check whether the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  // Gold Price API
  const fetchGoldPrice = async () => {
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }

    try {
      setGoldPriceLoading(true)
      setGoldPriceError('')
      const response = await axios.get(`${API_URL}/gold-price`, {
        headers: getAuthHeaders(),
      })
      setGoldPrice(response.data)
    } catch (error) {
      console.error('Gold price API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setGoldPriceError(
        error.response?.data?.detail || 'Unable to load the latest gold price.'
      )
    } finally {
      setGoldPriceLoading(false)
    }
  }

  // Inventory API
  const fetchInventory = async () => {
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }
    try {
      setInventoryLoading(true)
      setInventoryError('')
      const response = await axios.get(`${API_URL}/inventory`, {
        headers: getAuthHeaders(),
      })
      setInventoryData(response.data)
    } catch (error) {
      console.error('Inventory API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setInventoryError(error.response?.data?.detail || 'Unable to load inventory. Please check whether the backend is running.')
    } finally {
      setInventoryLoading(false)
    }
  }

  const handleOpeningStock = async (e) => {
    e.preventDefault()
    const weight = Number(openingWeight)
    if (!Number.isFinite(weight) || weight <= 0) {
      setInventoryError('Please enter a weight greater than zero.')
      return
    }
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }
    try {
      setStockSubmitting(true)
      setInventoryError('')
      setInventorySuccess('')
      const response = await axios.post(`${API_URL}/inventory/opening-stock`, {
        metal_type: metalType,
        weight_grams: weight,
      }, { headers: getAuthHeaders() })
      setInventorySuccess(response.data?.message || 'Opening stock recorded successfully.')
      setOpeningWeight('')
      await fetchInventory()
      await fetchDashboard()
    } catch (error) {
      console.error('Opening stock error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setInventoryError(error.response?.data?.detail || 'Unable to record opening stock. Please try again.')
    } finally {
      setStockSubmitting(false)
    }
  }

  // Purchases API: GET purchase history
  const fetchPurchases = async () => {
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }
    try {
      setPurchaseLoading(true)
      setPurchaseError('')
      const response = await axios.get(`${API_URL}/purchases`, {
        headers: getAuthHeaders(),
      })
      setPurchases(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      console.error('Purchases API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setPurchaseError(error.response?.data?.detail || 'Unable to load purchases. Please check whether the backend is running.')
    } finally {
      setPurchaseLoading(false)
    }
  }

  const handlePurchaseInput = (e) => {
    const { name, value } = e.target
    setPurchaseForm((previous) => ({ ...previous, [name]: value }))
  }

  // Purchases API: POST a new purchase
  const handleAddPurchase = async (e) => {
    e.preventDefault()
    const weight = Number(purchaseForm.weight_grams)
    const price = Number(purchaseForm.price_per_gram)

    if (!purchaseForm.supplier_name.trim()) {
      setPurchaseError('Please enter the supplier name.')
      return
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      setPurchaseError('Please enter a valid weight greater than zero.')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setPurchaseError('Please enter a valid price per gram greater than zero.')
      return
    }
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      setPurchaseError('Your session has expired. Please sign in again.')
      return
    }

    try {
      setPurchaseSubmitting(true)
      setPurchaseError('')
      setPurchaseSuccess('')
      const payload = {
        supplier_name: purchaseForm.supplier_name.trim(),
        metal_type: purchaseForm.metal_type,
        weight_grams: weight,
        price_per_gram: price,
        notes: purchaseForm.notes.trim() || null,
      }
      const response = await axios.post(`${API_URL}/purchases`, payload, {
        headers: getAuthHeaders(),
      })
      setPurchaseSuccess(`Purchase recorded successfully. Total: ${formatCurrency(response.data?.total_amount ?? weight * price)}`)
      setPurchaseForm({
        supplier_name: '',
        metal_type: 'gold',
        weight_grams: '',
        price_per_gram: '',
        notes: '',
      })
      await Promise.all([fetchPurchases(), fetchInventory(), fetchDashboard()])
    } catch (error) {
      console.error('Add purchase error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setPurchaseError(error.response?.data?.detail || 'Unable to record purchase. Please check the details and try again.')
    } finally {
      setPurchaseSubmitting(false)
    }
  }

  // Sales API: load existing sales (if the backend exposes GET /sales)
  const fetchSales = async () => {
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }
    try {
      setSalesLoading(true)
      setSalesError('')
      const response = await axios.get(`${API_URL}/sales`, {
        headers: getAuthHeaders(),
      })
      const data = response.data
      setSales(Array.isArray(data) ? data : Array.isArray(data?.sales) ? data.sales : [])
    } catch (error) {
      console.error('Sales API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      // Keep the sales form usable even if this backend only supports POST.
      setSalesError(error.response?.status === 405 || error.response?.status === 404
        ? 'Sales can be recorded, but this backend does not provide a sales-history endpoint.'
        : (error.response?.data?.detail || 'Unable to load sales history.'))
    } finally {
      setSalesLoading(false)
    }
  }

  const handleSaleInput = (e) => {
    const { name, value } = e.target
    setSaleForm((previous) => ({ ...previous, [name]: value }))
  }

  // Sales API: create a sale using the exact request fields from Swagger.
  const handleAddSale = async (e) => {
    e.preventDefault()
    const weight = Number(saleForm.weight_grams)
    const price = Number(saleForm.price_per_gram)
    const phone = saleForm.customer_phone.trim()

    if (!saleForm.customer_name.trim() || !saleForm.item_name.trim()) {
      setSalesError('Please enter the customer name and item name.')
      return
    }
    if (!phone) {
      setSalesError('Please enter the customer phone number.')
      return
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      setSalesError('Please enter a valid weight greater than zero.')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setSalesError('Please enter a valid price per gram greater than zero.')
      return
    }
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      setSalesError('Your session has expired. Please sign in again.')
      return
    }

    try {
      setSaleSubmitting(true)
      setSalesError('')
      setSalesSuccess('')
      const payload = {
        customer_name: saleForm.customer_name.trim(),
        customer_phone: phone,
        item_name: saleForm.item_name.trim(),
        metal_type: saleForm.metal_type,
        weight_grams: weight,
        price_per_gram: price,
      }
      const response = await axios.post(`${API_URL}/sales`, payload, {
        headers: getAuthHeaders(),
      })
      const createdSale = response.data || {}
      setSalesSuccess(`Sale recorded successfully. Invoice: ${createdSale.invoice_no || 'created'} | Total: ${formatCurrency(createdSale.grand_total ?? createdSale.subtotal ?? weight * price)}`)
      setSaleForm({
        customer_name: '',
        customer_phone: '',
        item_name: '',
        metal_type: 'gold',
        weight_grams: '',
        price_per_gram: '',
      })
      await Promise.all([fetchInventory(), fetchDashboard(), fetchSales()])
    } catch (error) {
      console.error('Add sale error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setSalesError(error.response?.data?.detail || 'Unable to record sale. Check available stock and the entered details.')
    } finally {
      setSaleSubmitting(false)
    }
  }

  // Billing API: load all generated invoices.
  const fetchBills = async () => {
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }
    try {
      setBillsLoading(true)
      setBillsError('')
      const response = await axios.get(`${API_URL}/bills`, { headers: getAuthHeaders() })
      setBills(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      console.error('Bills API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setBillsError(error.response?.data?.detail || 'Unable to load invoices. Please try again.')
    } finally {
      setBillsLoading(false)
    }
  }

  // Billing API: fetch one invoice by its invoice number.
  const fetchInvoice = async (invoiceNo) => {
    const value = invoiceNo.trim()
    if (!value) {
      setBillsError('Please enter an invoice number.')
      return
    }
    try {
      setInvoiceLoading(true)
      setBillsError('')
      const response = await axios.get(`${API_URL}/bills/${encodeURIComponent(value)}`, {
        headers: getAuthHeaders(),
      })
      setSelectedInvoice(response.data)
    } catch (error) {
      console.error('Invoice lookup error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setSelectedInvoice(null)
      setBillsError(error.response?.data?.detail || 'Invoice not found. Check the invoice number.')
    } finally {
      setInvoiceLoading(false)
    }
  }

  // Reports API: sales report requires start_date and end_date query parameters.
  // Purchases report has no query parameters, as confirmed in Swagger.
  const fetchReports = async () => {
    if (!reportStartDate || !reportEndDate) {
      setReportsError('Please select both start date and end date.')
      return
    }
    if (reportStartDate > reportEndDate) {
      setReportsError('Start date cannot be later than end date.')
      return
    }
    if (!localStorage.getItem('tachreque-token')) {
      setToken('')
      return
    }

    try {
      setReportsLoading(true)
      setReportsError('')
      const [salesResponse, purchasesResponse] = await Promise.all([
        axios.get(`${API_URL}/reports/sales`, {
          headers: getAuthHeaders(),
          params: { start_date: reportStartDate, end_date: reportEndDate },
        }),
        axios.get(`${API_URL}/reports/purchases`, {
          headers: getAuthHeaders(),
        }),
      ])
      setSalesReport(salesResponse.data || null)
      setPurchasesReport(purchasesResponse.data || null)
    } catch (error) {
      console.error('Reports API error:', error)
      if (error.response?.status === 401) {
        handleUnauthorized()
        return
      }
      setReportsError(error.response?.data?.detail || 'Unable to load reports. Please check the selected dates and backend.')
    } finally {
      setReportsLoading(false)
    }
  }

  useEffect(() => {
    if (token && activePage === 'Inventory') fetchInventory()
    if (token && activePage === 'Purchases') fetchPurchases()
    if (token && activePage === 'Sales') fetchSales()
    if (token && activePage === 'Billing') {
      setSelectedInvoice(null)
      setInvoiceSearch('')
      fetchBills()
    }
    if (token && activePage === 'Reports') fetchReports()
  }, [activePage, token])

  useEffect(() => {
    if (token) {
      fetchDashboard()
      fetchGoldPrice()
    }
  }, [token])

  // Theme styles
  const colors = {
    page: dark ? 'bg-[#101B35] text-[#F1EBDD]' : 'bg-[#F4EEE8] text-[#382333]',
    sidebar: dark ? 'bg-[#101B35] text-white border-r border-[#34415B]' : 'bg-[#51263F] text-white',
    header: dark ? 'bg-[#172440] border-[#34415B]' : 'bg-[#FFFDF9] border-[#E7DDD5]',
    card: dark ? 'bg-[#1D2A48] border-[#35415B]' : 'bg-white border-[#E8DED6]',
    muted: dark ? 'text-[#B9C2D3]' : 'text-[#887B77]',
    accent: dark ? 'bg-[#C6A15B] text-[#101B35]' : 'bg-[#D9B78A] text-[#382333]',
    iconBackground: dark ? 'bg-[#293958] text-[#E5BD70]' : 'bg-[#F5EADF] text-[#8D647A]',
    field: dark
      ? 'border-[#405071] bg-[#172440] text-[#F1EBDD] placeholder:text-[#8995AA]'
      : 'border-[#E8DED6] bg-white text-[#382333] placeholder:text-[#A69A95]',
  }

  // Login screen
  if (!token) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 transition-colors duration-300 ${colors.page}`}>
        <div className={`w-full max-w-md rounded-3xl border p-8 shadow-xl ${colors.card}`}>
          <div className="mb-8 text-center">
            <Gem className="mx-auto mb-4 text-[#C6A15B]" size={48} />
            <h1 className="text-3xl font-serif tracking-widest">TACHREQUE</h1>
            <p className="mt-2 text-xs tracking-[3px] text-[#C6A15B]">JEWELLERY MANAGEMENT</p>
            <h2 className="mt-8 text-2xl font-semibold">Welcome Back</h2>
            <p className={`mt-2 text-sm ${colors.muted}`}>Sign in to manage your jewellery store.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">Username</label>
              <input type="text" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} placeholder="Enter your username" autoComplete="username" required className={`w-full rounded-xl border px-4 py-3 outline-none transition focus:border-[#C6A15B] ${colors.field}`} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Password</label>
              <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required className={`w-full rounded-xl border px-4 py-3 outline-none transition focus:border-[#C6A15B] ${colors.field}`} />
            </div>
            {loginError && <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{loginError}</div>}
            <button type="submit" disabled={loginLoading} className={`w-full rounded-xl py-3 font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${colors.accent}`}>
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <button onClick={() => setTheme(dark ? 'light' : 'dark')} className={`mt-6 flex w-full items-center justify-center gap-2 text-sm ${colors.muted}`}>
            {dark ? <Sun size={17} /> : <Moon size={17} />} Switch Theme
          </button>
          <p className={`mt-8 text-center text-xs ${colors.muted}`}>© 2026 Tachreque. All rights reserved.</p>
        </div>
      </div>
    )
  }

  const overall = dashboard?.overall || {}
  const today = dashboard?.today || {}
  const inventory = dashboard?.inventory || {}

  const dashboardCards = [
    { title: 'Total Revenue', value: formatCurrency(overall.total_revenue), icon: IndianRupee, description: 'Overall business revenue' },
    { title: 'Total Sales', value: overall.total_sales_count ?? 0, icon: TrendingUp, description: 'Total sales transactions' },
    { title: 'Gold Stock', value: `${inventory.gold_weight_grams ?? 0} g`, icon: Gem, description: 'Available gold weight' },
    { title: 'Total Purchases', value: formatCurrency(overall.total_purchase_value), icon: ShoppingCart, description: 'Overall purchase value' },
  ]

  const purchaseTotal = Number(purchaseForm.weight_grams || 0) * Number(purchaseForm.price_per_gram || 0)
  const saleSubtotal = Number(saleForm.weight_grams || 0) * Number(saleForm.price_per_gram || 0)

  return (
    <div className={`min-h-screen transition-colors duration-300 ${colors.page}`}>
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-20 w-64 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${colors.sidebar}`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-7">
          <Gem className="text-[#D9B66F]" size={32} />
          <div>
            <h1 className="text-2xl font-serif tracking-widest">TACHREQUE</h1>
            <p className="text-[10px] tracking-[3px] text-[#D9B66F]">JEWELLERY MANAGEMENT</p>
          </div>
        </div>
        <p className="px-6 pb-3 pt-8 text-xs uppercase tracking-widest text-white/40">Main Menu</p>
        <nav className="space-y-2 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon
            const selected = activePage === item.name
            return (
              <button key={item.name} onClick={() => setActivePage(item.name)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${selected ? colors.accent : 'text-white/75 hover:bg-white/10'}`}>
                <Icon size={19} /><span className="text-sm font-medium">{item.name}</span>
              </button>
            )
          })}
        </nav>
        <div className="absolute bottom-6 left-4 right-4">
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-white/70 hover:bg-white/10">
            <LogOut size={19} /><span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className={`min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        <header className={`sticky top-0 z-10 flex h-20 items-center justify-between border-b px-5 md:px-10 ${colors.header}`}>
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-lg p-2 hover:bg-black/5" aria-label="Toggle sidebar"><Menu size={22} /></button>
            <div>
              <h2 className="text-xl font-semibold">{activePage}</h2>
              <p className={`text-xs ${colors.muted}`}>Tachreque / {activePage}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => setTheme(dark ? 'light' : 'dark')} title={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-label="Change theme" className={`rounded-full p-3 transition ${dark ? 'bg-[#293958] text-[#E5BD70] hover:bg-[#354766]' : 'bg-[#F4EEE8] text-[#51263F] hover:bg-[#EDE2D9]'}`}>
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className={`rounded-full p-3 ${dark ? 'bg-[#293958]' : 'bg-[#F4EEE8]'}`} title="Notifications"><Bell size={19} /></button>
            <div className="hidden text-right sm:block"><p className="text-sm font-semibold">Store Owner</p><p className={`text-xs ${colors.muted}`}>Administrator</p></div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-full font-semibold ${colors.accent}`}>SO</div>
          </div>
        </header>

        <section className="p-5 md:p-8 lg:p-10">
          {/* DASHBOARD */}
          {activePage === 'Dashboard' ? (
            <>
              <div className="mb-8">
                <p className={`text-sm ${colors.muted}`}>Welcome back!</p>
                <h1 className="mt-1 text-3xl font-semibold">Store Overview</h1>
                <p className={`mt-2 text-sm ${colors.muted}`}>Here's what's happening with your jewellery business.</p>
              </div>

              {apiError && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"><span>{apiError}</span><button onClick={fetchDashboard} disabled={loading} className="flex items-center gap-2 font-semibold"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} />Retry</button></div>}

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {dashboardCards.map((card) => {
                  const Icon = card.icon
                  return <div key={card.title} className={`rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${colors.card}`}>
                    <div className="flex items-center justify-between"><p className={`text-sm ${colors.muted}`}>{card.title}</p><span className={`rounded-xl p-3 ${colors.iconBackground}`}><Icon size={21} /></span></div>
                    <h2 className="mt-5 break-words text-2xl font-semibold md:text-3xl">{loading ? '...' : card.value}</h2>
                    <p className={`mt-2 text-xs ${colors.muted}`}>{card.description}</p>
                  </div>
                })}
              </div>

              {/* LIVE GOLD PRICE */}
              <div className={`mt-8 rounded-2xl border p-6 md:p-7 ${colors.card}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className={`rounded-xl p-3 ${colors.iconBackground}`}>
                      <Coins size={26} />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold">Live Gold Price</h2>
                      <p className={`mt-1 text-sm ${colors.muted}`}>
                        Current gold spot price converted to INR per gram
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={fetchGoldPrice}
                    disabled={goldPriceLoading}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-50 ${colors.accent}`}
                  >
                    <RefreshCw size={16} className={goldPriceLoading ? 'animate-spin' : ''} />
                    Refresh Price
                  </button>
                </div>

                {goldPriceError && (
                  <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
                    {goldPriceError}
                  </div>
                )}

                <div className={`mt-6 rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}>
                  <p className={`text-sm ${colors.muted}`}>Gold Spot Price · 1 Gram</p>
                  <h2 className="mt-2 break-words text-3xl font-bold">
                    {goldPriceLoading && !goldPrice
                      ? 'Loading...'
                      : goldPrice?.spot_price_per_gram_inr
                        ? formatCurrency(goldPrice.spot_price_per_gram_inr)
                        : 'Price unavailable'}
                  </h2>
                  <p className={`mt-2 text-xs ${colors.muted}`}>Currency: INR · Unit: Gram</p>
                </div>

                {goldPrice && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className={`text-xs ${colors.muted}`}>Data Source</p>
                      <p className="mt-1 text-sm font-semibold">{goldPrice.source || 'Gold API'}</p>
                    </div>
                    <div>
                      <p className={`text-xs ${colors.muted}`}>Last Fetched</p>
                      <p className="mt-1 text-sm font-semibold">
                        {goldPrice.fetched_at
                          ? new Date(goldPrice.fetched_at).toLocaleString('en-IN')
                          : 'Not available'}
                      </p>
                    </div>
                  </div>
                )}

                {goldPrice?.warning && (
                  <p className="mt-4 text-xs text-amber-600">{goldPrice.warning}</p>
                )}

                <div className={`mt-5 border-t pt-4 ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}>
                  <a
                    href={`${API_URL}/gold-price`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#B58A45] hover:underline"
                  >
                    View API Source <ArrowUpRight size={15} />
                  </a>
                  <p className={`mt-2 text-xs ${colors.muted}`}>
                    Price data is cached by the backend for one hour. This is a spot-price reference, not the final jewellery selling price.
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="mb-4 text-xl font-semibold">Today's Business</h2>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { title: "Today's Revenue", value: formatCurrency(today.revenue), icon: IndianRupee },
                    { title: "Today's Sales", value: today.sales_count ?? 0, icon: TrendingUp },
                    { title: "Today's Invoices", value: today.invoice_count ?? 0, icon: Receipt },
                    { title: "Today's Purchases", value: today.purchase_count ?? 0, icon: ShoppingCart },
                  ].map((item) => {
                    const Icon = item.icon
                    return <div key={item.title} className={`rounded-2xl border p-5 ${colors.card}`}>
                      <div className="flex items-center justify-between"><p className={`text-sm ${colors.muted}`}>{item.title}</p><Icon size={20} className="text-[#C6A15B]" /></div>
                      <h3 className="mt-4 text-2xl font-semibold">{loading ? '...' : item.value}</h3>
                    </div>
                  })}
                </div>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-3">
                <div className={`rounded-2xl border p-7 lg:col-span-2 ${colors.card}`}>
                  <div className="flex items-center justify-between"><div><h3 className="text-lg font-semibold">Inventory Overview</h3><p className={`mt-1 text-sm ${colors.muted}`}>Current metal stock</p></div><Boxes className="text-[#C6A15B]" size={25} /></div>
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <div className={`rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><div className="flex items-center gap-3"><Gem className="text-[#C6A15B]" size={25} /><span className={`text-sm ${colors.muted}`}>Gold Stock</span></div><h2 className="mt-4 text-3xl font-semibold">{loading ? '...' : `${inventory.gold_weight_grams ?? 0} g`}</h2></div>
                    <div className={`rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><div className="flex items-center gap-3"><Coins className="text-[#C6A15B]" size={25} /><span className={`text-sm ${colors.muted}`}>Silver Stock</span></div><h2 className="mt-4 text-3xl font-semibold">{loading ? '...' : `${inventory.silver_weight_grams ?? 0} g`}</h2></div>
                  </div>
                  <div className={`mt-6 flex items-center gap-2 text-sm ${colors.muted}`}><CalendarDays size={17} />Report date: {dashboard?.date || 'Loading...'}</div>
                </div>

                <div className={`rounded-2xl border p-7 ${colors.card}`}>
                  <h3 className="text-lg font-semibold">Quick Actions</h3><p className={`mt-1 text-sm ${colors.muted}`}>Manage your store</p>
                  <div className="mt-6 space-y-3">
                    {[
                      { label: 'Add Inventory', page: 'Inventory' },
                      { label: 'Record Purchase', page: 'Purchases' },
                      { label: 'Create Sale', page: 'Sales' },
                      { label: 'Generate Bill', page: 'Billing' },
                    ].map((action) => <button key={action.label} onClick={() => setActivePage(action.page)} className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${dark ? 'border-[#405071] hover:bg-[#293958]' : 'border-[#E8DED6] hover:bg-[#F8F1EB]'}`}>+ {action.label}</button>)}
                  </div>
                </div>
              </div>

              <div className={`mt-8 rounded-2xl border p-7 ${colors.card}`}>
                <div className="flex items-center justify-between"><div><h3 className="text-lg font-semibold">Business Performance</h3><p className={`mt-1 text-sm ${colors.muted}`}>Sales overview</p></div><ArrowUpRight className="text-[#C6A15B]" /></div>
                <div className="flex h-52 items-center justify-center"><div className="text-center"><BarChart3 className="mx-auto mb-3 text-[#C6A15B]" size={48} /><p className={`text-sm ${colors.muted}`}>Sales chart will be added using sales history data.</p></div></div>
              </div>

              <div className="mt-6 flex justify-end"><button onClick={fetchDashboard} disabled={loading} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition disabled:opacity-50 ${colors.accent}`}><RefreshCw size={17} className={loading ? 'animate-spin' : ''} />Refresh Dashboard</button></div>
            </>
          ) : activePage === 'Inventory' ? (
            <>
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4"><div><p className={`text-sm ${colors.muted}`}>Stock management</p><h1 className="mt-1 text-3xl font-semibold">Inventory Overview</h1><p className={`mt-2 text-sm ${colors.muted}`}>Monitor your current gold and silver stock.</p></div><button onClick={fetchInventory} disabled={inventoryLoading} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition disabled:opacity-50 ${colors.accent}`}><RefreshCw size={17} className={inventoryLoading ? 'animate-spin' : ''} />Refresh Stock</button></div>

              {inventoryError && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"><span>{inventoryError}</span><button onClick={() => setInventoryError('')} className="font-semibold">Dismiss</button></div>}
              {inventorySuccess && <div className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">{inventorySuccess}</div>}

              <div className="grid gap-5 md:grid-cols-2">
                <div className={`rounded-2xl border p-6 shadow-sm ${colors.card}`}><div className="flex items-center justify-between"><div><p className={`text-sm ${colors.muted}`}>Available Gold</p><h2 className="mt-3 text-3xl font-semibold">{inventoryLoading && !inventoryData ? '...' : `${inventoryData?.gold_weight_grams ?? '—'} g`}</h2></div><span className={`rounded-2xl p-4 ${colors.iconBackground}`}><Gem size={28} /></span></div><p className={`mt-4 text-xs ${colors.muted}`}>Total gold weight currently recorded</p></div>
                <div className={`rounded-2xl border p-6 shadow-sm ${colors.card}`}><div className="flex items-center justify-between"><div><p className={`text-sm ${colors.muted}`}>Available Silver</p><h2 className="mt-3 text-3xl font-semibold">{inventoryLoading && !inventoryData ? '...' : `${inventoryData?.silver_weight_grams ?? '—'} g`}</h2></div><span className={`rounded-2xl p-4 ${colors.iconBackground}`}><Coins size={28} /></span></div><p className={`mt-4 text-xs ${colors.muted}`}>Total silver weight currently recorded</p></div>
              </div>

              <div className={`mt-8 max-w-3xl rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-6"><h2 className="text-xl font-semibold">Record Opening Stock</h2><p className={`mt-1 text-sm ${colors.muted}`}>Add the initial or additional metal weight to your stock.</p></div>
                <form onSubmit={handleOpeningStock} className="space-y-5">
                  <div><label className="mb-2 block text-sm font-medium">Metal Type</label><select value={metalType} onChange={(e) => setMetalType(e.target.value)} className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`}><option value="gold">Gold</option><option value="silver">Silver</option></select></div>
                  <div><label className="mb-2 block text-sm font-medium">Weight (grams)</label><input type="number" min="0.001" step="0.001" value={openingWeight} onChange={(e) => setOpeningWeight(e.target.value)} placeholder="Enter weight in grams" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                  <button type="submit" disabled={stockSubmitting} className={`rounded-xl px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${colors.accent}`}>{stockSubmitting ? 'Saving Stock...' : 'Add Opening Stock'}</button>
                </form>
              </div>
              <p className={`mt-6 text-xs ${colors.muted}`}>Note: This page manages total gold and silver weight using the existing inventory API. Stock values are currently held in backend memory and reset when the backend restarts.</p>
            </>
          ) : activePage === 'Purchases' ? (
            <>
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4"><div><p className={`text-sm ${colors.muted}`}>Supplier and stock management</p><h1 className="mt-1 text-3xl font-semibold">Purchase Management</h1><p className={`mt-2 text-sm ${colors.muted}`}>Record gold and silver purchases and view purchase history.</p></div><button onClick={fetchPurchases} disabled={purchaseLoading} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium disabled:opacity-50 ${colors.accent}`}><RefreshCw size={17} className={purchaseLoading ? 'animate-spin' : ''} />Refresh Purchases</button></div>

              {purchaseError && <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"><span>{purchaseError}</span><button onClick={() => setPurchaseError('')} className="font-semibold">Dismiss</button></div>}
              {purchaseSuccess && <div className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">{purchaseSuccess}</div>}

              <div className={`max-w-4xl rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-6"><h2 className="text-xl font-semibold">Record New Purchase</h2><p className={`mt-1 text-sm ${colors.muted}`}>Enter supplier, metal, weight and purchase rate.</p></div>
                <form onSubmit={handleAddPurchase} className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div><label className="mb-2 block text-sm font-medium">Supplier Name</label><input name="supplier_name" type="text" maxLength="100" value={purchaseForm.supplier_name} onChange={handlePurchaseInput} placeholder="Enter supplier name" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                    <div><label className="mb-2 block text-sm font-medium">Metal Type</label><select name="metal_type" value={purchaseForm.metal_type} onChange={handlePurchaseInput} className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`}><option value="gold">Gold</option><option value="silver">Silver</option></select></div>
                    <div><label className="mb-2 block text-sm font-medium">Weight (grams)</label><input name="weight_grams" type="number" min="0.001" step="0.001" value={purchaseForm.weight_grams} onChange={handlePurchaseInput} placeholder="e.g. 10.500" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                    <div><label className="mb-2 block text-sm font-medium">Price per Gram (₹)</label><input name="price_per_gram" type="number" min="0.01" step="0.01" value={purchaseForm.price_per_gram} onChange={handlePurchaseInput} placeholder="Enter rate per gram" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                  </div>
                  <div><label className="mb-2 block text-sm font-medium">Notes (Optional)</label><textarea name="notes" rows="3" value={purchaseForm.notes} onChange={handlePurchaseInput} placeholder="Add any purchase details" className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                  <div className={`rounded-xl p-4 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><p className={`text-sm ${colors.muted}`}>Calculated Purchase Amount</p><p className="mt-1 text-2xl font-semibold">{formatCurrency(purchaseTotal)}</p><p className={`mt-1 text-xs ${colors.muted}`}>Weight × Price per gram</p></div>
                  <button type="submit" disabled={purchaseSubmitting} className={`rounded-xl px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${colors.accent}`}>{purchaseSubmitting ? 'Saving Purchase...' : 'Save Purchase'}</button>
                </form>
              </div>

              <div className={`mt-8 rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Purchase History</h2><p className={`mt-1 text-sm ${colors.muted}`}>Previously recorded purchases</p></div><span className={`rounded-full px-4 py-2 text-sm ${colors.iconBackground}`}>{purchases.length} record(s)</span></div>
                {purchaseLoading ? <div className={`py-10 text-center text-sm ${colors.muted}`}>Loading purchase history...</div> : purchases.length === 0 ? <div className={`rounded-xl border border-dashed p-10 text-center ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}><ShoppingCart className="mx-auto mb-3 text-[#C6A15B]" size={35} /><p className="font-medium">No purchases recorded yet</p><p className={`mt-1 text-sm ${colors.muted}`}>Your saved purchases will appear here.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className={`${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'} ${colors.muted}`}><th className="rounded-l-lg px-4 py-3 font-semibold">ID</th><th className="px-4 py-3 font-semibold">Supplier</th><th className="px-4 py-3 font-semibold">Metal</th><th className="px-4 py-3 text-right font-semibold">Weight</th><th className="px-4 py-3 text-right font-semibold">Rate / gram</th><th className="rounded-r-lg px-4 py-3 text-right font-semibold">Total Amount</th></tr></thead><tbody>{purchases.map((purchase) => <tr key={purchase.id} className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-4">#{purchase.id}</td><td className="px-4 py-4 font-medium">{purchase.supplier_name}</td><td className="px-4 py-4 capitalize">{purchase.metal_type}</td><td className="px-4 py-4 text-right">{formatWeight(purchase.weight_grams)}</td><td className="px-4 py-4 text-right">{formatCurrency(purchase.price_per_gram)}</td><td className="px-4 py-4 text-right font-semibold">{formatCurrency(purchase.total_amount)}</td></tr>)}</tbody></table></div>}
              </div>
              <p className={`mt-5 text-xs ${colors.muted}`}>Note: Purchase records and stock are currently stored in backend memory. They reset when the backend server restarts.</p>
            </>
          ) : activePage === 'Sales' ? (
            <>
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className={`text-sm ${colors.muted}`}>Customer transactions</p>
                  <h1 className="mt-1 text-3xl font-semibold">Sales Management</h1>
                  <p className={`mt-2 text-sm ${colors.muted}`}>Record jewellery sales and view the generated invoice totals.</p>
                </div>
                <button onClick={fetchSales} disabled={salesLoading} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium disabled:opacity-50 ${colors.accent}`}>
                  <RefreshCw size={17} className={salesLoading ? 'animate-spin' : ''} />Refresh Sales
                </button>
              </div>

              {salesError && <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"><span>{salesError}</span><button onClick={() => setSalesError('')} className="font-semibold">Dismiss</button></div>}
              {salesSuccess && <div className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">{salesSuccess}</div>}

              <div className={`max-w-4xl rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-6"><h2 className="text-xl font-semibold">Record New Sale</h2><p className={`mt-1 text-sm ${colors.muted}`}>Enter customer and jewellery item details. GST and invoice totals are calculated by the backend.</p></div>
                <form onSubmit={handleAddSale} className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div><label className="mb-2 block text-sm font-medium">Customer Name</label><input name="customer_name" type="text" maxLength="100" value={saleForm.customer_name} onChange={handleSaleInput} placeholder="Enter customer name" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                    <div><label className="mb-2 block text-sm font-medium">Customer Phone</label><input name="customer_phone" type="tel" maxLength="15" value={saleForm.customer_phone} onChange={handleSaleInput} placeholder="Enter phone number" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                    <div><label className="mb-2 block text-sm font-medium">Item Name</label><input name="item_name" type="text" maxLength="100" value={saleForm.item_name} onChange={handleSaleInput} placeholder="e.g. Gold Ring" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                    <div><label className="mb-2 block text-sm font-medium">Metal Type</label><select name="metal_type" value={saleForm.metal_type} onChange={handleSaleInput} className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`}><option value="gold">Gold</option><option value="silver">Silver</option></select></div>
                    <div><label className="mb-2 block text-sm font-medium">Weight (grams)</label><input name="weight_grams" type="number" min="0.001" step="0.001" value={saleForm.weight_grams} onChange={handleSaleInput} placeholder="e.g. 5.500" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                    <div><label className="mb-2 block text-sm font-medium">Price per Gram (₹)</label><input name="price_per_gram" type="number" min="0.01" step="0.01" value={saleForm.price_per_gram} onChange={handleSaleInput} placeholder="Enter rate per gram" required className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} /></div>
                  </div>
                  <div className={`rounded-xl p-4 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><p className={`text-sm ${colors.muted}`}>Estimated Subtotal (before GST)</p><p className="mt-1 text-2xl font-semibold">{formatCurrency(saleSubtotal)}</p><p className={`mt-1 text-xs ${colors.muted}`}>Weight × Price per gram. Final GST and grand total come from the backend.</p></div>
                  <button type="submit" disabled={saleSubmitting} className={`rounded-xl px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${colors.accent}`}>{saleSubmitting ? 'Recording Sale...' : 'Save Sale'}</button>
                </form>
              </div>

              <div className={`mt-8 rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Sales History</h2><p className={`mt-1 text-sm ${colors.muted}`}>Previously recorded sales</p></div><span className={`rounded-full px-4 py-2 text-sm ${colors.iconBackground}`}>{sales.length} record(s)</span></div>
                {salesLoading ? <div className={`py-10 text-center text-sm ${colors.muted}`}>Loading sales history...</div> : sales.length === 0 ? <div className={`rounded-xl border border-dashed p-10 text-center ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}><Receipt className="mx-auto mb-3 text-[#C6A15B]" size={35} /><p className="font-medium">No sales history available</p><p className={`mt-1 text-sm ${colors.muted}`}>Successfully recorded sales will appear here if the backend supports GET /sales.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead><tr className={`${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'} ${colors.muted}`}><th className="rounded-l-lg px-4 py-3 font-semibold">Invoice</th><th className="px-4 py-3 font-semibold">Customer</th><th className="px-4 py-3 font-semibold">Item</th><th className="px-4 py-3 font-semibold">Metal</th><th className="px-4 py-3 text-right font-semibold">Weight</th><th className="px-4 py-3 text-right font-semibold">GST</th><th className="rounded-r-lg px-4 py-3 text-right font-semibold">Grand Total</th></tr></thead><tbody>{sales.map((sale, index) => <tr key={sale.id ?? sale.invoice_no ?? index} className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-4 font-medium">{sale.invoice_no || `#${sale.id ?? index + 1}`}</td><td className="px-4 py-4">{sale.customer_name || '—'}<p className={`text-xs ${colors.muted}`}>{sale.customer_phone || ''}</p></td><td className="px-4 py-4">{sale.item_name || '—'}</td><td className="px-4 py-4 capitalize">{sale.metal_type || '—'}</td><td className="px-4 py-4 text-right">{formatWeight(sale.weight_grams)}</td><td className="px-4 py-4 text-right">{formatCurrency(sale.gst_amount)}</td><td className="px-4 py-4 text-right font-semibold">{formatCurrency(sale.grand_total)}</td></tr>)}</tbody></table></div>}
              </div>
              <p className={`mt-5 text-xs ${colors.muted}`}>Note: The backend calculates GST, invoice number and remaining stock. Sales and stock may reset when the backend restarts if stored in memory.</p>
            </>
          ) : activePage === 'Billing' ? (
            <>
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className={`text-sm ${colors.muted}`}>Invoices and payment summaries</p>
                  <h1 className="mt-1 text-3xl font-semibold">Billing & Invoices</h1>
                  <p className={`mt-2 text-sm ${colors.muted}`}>View generated invoices, search by invoice number, and print customer bills.</p>
                </div>
                <button onClick={fetchBills} disabled={billsLoading} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium disabled:opacity-50 ${colors.accent}`}>
                  <RefreshCw size={17} className={billsLoading ? 'animate-spin' : ''} /> Refresh Invoices
                </button>
              </div>

              {billsError && <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"><span>{billsError}</span><button onClick={() => setBillsError('')} className="font-semibold">Dismiss</button></div>}

              <div className={`mb-8 rounded-2xl border p-6 ${colors.card}`}>
                <h2 className="text-xl font-semibold">Find an Invoice</h2>
                <p className={`mt-1 text-sm ${colors.muted}`}>Enter the invoice number generated after recording a sale.</p>
                <form onSubmit={(e) => { e.preventDefault(); fetchInvoice(invoiceSearch) }} className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <input value={invoiceSearch} onChange={(e) => setInvoiceSearch(e.target.value)} placeholder="e.g. TACH-20261209-0001" className={`min-w-0 flex-1 rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} />
                  <button type="submit" disabled={invoiceLoading} className={`flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50 ${colors.accent}`}><Search size={17} />{invoiceLoading ? 'Searching...' : 'Search Invoice'}</button>
                </form>
              </div>

              {selectedInvoice && (
                <div id="printable-invoice" className={`mb-8 rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                  <style>{`@media print { body * { visibility: hidden !important; } #printable-invoice, #printable-invoice * { visibility: visible !important; } #printable-invoice { position: absolute; left: 0; top: 0; width: 100%; margin: 0; border: 0; box-shadow: none; color: #222 !important; background: #fff !important; } .no-print { display: none !important; } }`}</style>
                  <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div><div className="flex items-center gap-2 text-[#C6A15B]"><Gem size={25} /><span className="text-sm font-semibold tracking-[3px]">TACHREQUE</span></div><h2 className="mt-3 text-2xl font-semibold">INVOICE</h2><p className={`mt-1 text-sm ${colors.muted}`}>Jewellery Management</p></div>
                    <div className="text-left sm:text-right"><p className={`text-xs uppercase tracking-wider ${colors.muted}`}>Invoice Number</p><p className="mt-1 break-all font-semibold">{selectedInvoice.invoice_no}</p></div>
                  </div>
                  <div className={`grid gap-4 border-y py-5 sm:grid-cols-2 ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}>
                    <div><p className={`text-xs uppercase ${colors.muted}`}>Billed To</p><p className="mt-2 font-semibold">{selectedInvoice.customer_name}</p><p className={`text-sm ${colors.muted}`}>{selectedInvoice.customer_phone}</p></div>
                    <div><p className={`text-xs uppercase ${colors.muted}`}>Item Details</p><p className="mt-2 font-semibold">{selectedInvoice.item_name}</p><p className={`text-sm capitalize ${colors.muted}`}>{selectedInvoice.metal_type} · {formatWeight(selectedInvoice.weight_grams)}</p></div>
                  </div>
                  <div className="mt-5 overflow-x-auto"><table className="w-full text-sm"><thead><tr className={`${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'} text-left`}><th className="px-4 py-3">Description</th><th className="px-4 py-3 text-right">Amount</th></tr></thead><tbody>
                    <tr className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-3">{selectedInvoice.item_name} ({formatWeight(selectedInvoice.weight_grams)} × {formatCurrency(selectedInvoice.price_per_gram)})</td><td className="px-4 py-3 text-right">{formatCurrency(selectedInvoice.subtotal)}</td></tr>
                    <tr className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-3">GST ({Number(selectedInvoice.gst_rate || 0).toFixed(2)}%)</td><td className="px-4 py-3 text-right">{formatCurrency(selectedInvoice.gst_amount)}</td></tr>
                  </tbody></table></div>
                  <div className="mt-5 ml-auto max-w-sm space-y-2"><div className="flex justify-between text-sm"><span className={colors.muted}>Subtotal</span><span>{formatCurrency(selectedInvoice.subtotal)}</span></div><div className="flex justify-between text-sm"><span className={colors.muted}>GST</span><span>{formatCurrency(selectedInvoice.gst_amount)}</span></div><div className="flex justify-between border-t border-[#C6A15B] pt-3 text-lg font-bold"><span>Grand Total</span><span>{formatCurrency(selectedInvoice.grand_total)}</span></div></div>
                  <div className={`mt-6 flex flex-wrap justify-between gap-3 border-t pt-4 text-xs ${colors.muted} ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}><span>Remaining stock: {formatWeight(selectedInvoice.remaining_stock_grams)}</span><span>Thank you for shopping with Tachreque.</span></div>
                  <div className="no-print mt-6 flex flex-wrap gap-3"><button onClick={() => window.print()} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold ${colors.accent}`}><Printer size={17} /> Print Invoice</button><button onClick={() => setSelectedInvoice(null)} className={`rounded-xl border px-5 py-3 text-sm ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}>Close Invoice</button></div>
                </div>
              )}

              <div className={`rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Invoice History</h2><p className={`mt-1 text-sm ${colors.muted}`}>Invoices generated from successful sales</p></div><span className={`rounded-full px-4 py-2 text-sm ${colors.iconBackground}`}>{bills.length} invoice(s)</span></div>
                {billsLoading ? <div className={`py-10 text-center text-sm ${colors.muted}`}>Loading invoices...</div> : bills.length === 0 ? <div className={`rounded-xl border border-dashed p-10 text-center ${dark ? 'border-[#405071]' : 'border-[#E8DED6]'}`}><FileText className="mx-auto mb-3 text-[#C6A15B]" size={36} /><p className="font-medium">No invoices found</p><p className={`mt-1 text-sm ${colors.muted}`}>Record a sale first. Its generated invoice will appear here.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr className={`${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'} ${colors.muted}`}><th className="rounded-l-lg px-4 py-3">Invoice Number</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Item</th><th className="px-4 py-3 text-right">Subtotal</th><th className="px-4 py-3 text-right">GST</th><th className="px-4 py-3 text-right">Grand Total</th><th className="rounded-r-lg px-4 py-3 text-center">Action</th></tr></thead><tbody>{bills.map((bill) => <tr key={bill.id ?? bill.invoice_no} className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-4 font-medium">{bill.invoice_no}</td><td className="px-4 py-4">{bill.customer_name}<p className={`text-xs ${colors.muted}`}>{bill.customer_phone}</p></td><td className="px-4 py-4">{bill.item_name}</td><td className="px-4 py-4 text-right">{formatCurrency(bill.subtotal)}</td><td className="px-4 py-4 text-right">{formatCurrency(bill.gst_amount)}</td><td className="px-4 py-4 text-right font-semibold">{formatCurrency(bill.grand_total)}</td><td className="px-4 py-4 text-center"><button onClick={() => { setInvoiceSearch(bill.invoice_no); fetchInvoice(bill.invoice_no) }} className="font-semibold text-[#B58A45] hover:underline">View</button></td></tr>)}</tbody></table></div>}
              </div>
              <p className={`mt-5 text-xs ${colors.muted}`}>Invoice details are retrieved from the existing backend billing API. Printing opens your browser's print dialog, where you can print or save as PDF.</p>
            </>
          ) : activePage === 'Reports' ? (
            <>
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className={`text-sm ${colors.muted}`}>Business performance and transaction summaries</p>
                  <h1 className="mt-1 text-3xl font-semibold">Business Reports</h1>
                  <p className={`mt-2 text-sm ${colors.muted}`}>Review sales for a selected date range and view recorded purchases.</p>
                </div>
                <button onClick={fetchReports} disabled={reportsLoading} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium disabled:opacity-50 ${colors.accent}`}>
                  <RefreshCw size={17} className={reportsLoading ? 'animate-spin' : ''} /> Refresh Reports
                </button>
              </div>

              <div className={`mb-6 rounded-2xl border p-6 ${colors.card}`}>
                <h2 className="text-lg font-semibold">Sales Report Date Range</h2>
                <p className={`mt-1 text-sm ${colors.muted}`}>Choose dates in YYYY-MM-DD format. The purchases report uses all records returned by the backend.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
                  <div>
                    <label className="mb-2 block text-sm font-medium">Start Date</label>
                    <input type="date" value={reportStartDate} max={reportEndDate || undefined} onChange={(e) => setReportStartDate(e.target.value)} className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium">End Date</label>
                    <input type="date" value={reportEndDate} min={reportStartDate || undefined} onChange={(e) => setReportEndDate(e.target.value)} className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-[#C6A15B] ${colors.field}`} />
                  </div>
                  <div className="flex items-end">
                    <button onClick={fetchReports} disabled={reportsLoading} className={`w-full rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50 ${colors.accent}`}>{reportsLoading ? 'Loading...' : 'Generate Report'}</button>
                  </div>
                </div>
              </div>

              {reportsError && <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"><span>{reportsError}</span><button onClick={() => setReportsError('')} className="font-semibold">Dismiss</button></div>}

              <div className={`mb-8 rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-xl font-semibold">Sales Report</h2><p className={`mt-1 text-sm ${colors.muted}`}>{salesReport ? `${salesReport.start_date || reportStartDate} to ${salesReport.end_date || reportEndDate}` : 'Selected date range'}</p></div>
                  <span className={`rounded-full px-4 py-2 text-sm ${colors.iconBackground}`}>{salesReport?.total_sales ?? 0} sale(s)</span>
                </div>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                  <div className={`rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><p className={`text-sm ${colors.muted}`}>Total Sales</p><h3 className="mt-2 text-2xl font-semibold">{reportsLoading && !salesReport ? '...' : (salesReport?.total_sales ?? 0)}</h3></div>
                  <div className={`rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><p className={`text-sm ${colors.muted}`}>Total Revenue</p><h3 className="mt-2 text-2xl font-semibold">{reportsLoading && !salesReport ? '...' : formatCurrency(salesReport?.total_revenue)}</h3></div>
                </div>
                {!salesReport ? <p className={`py-6 text-center text-sm ${colors.muted}`}>{reportsLoading ? 'Loading sales report...' : 'Select a date range and generate the report.'}</p> : !Array.isArray(salesReport.sales) || salesReport.sales.length === 0 ? <p className={`py-6 text-center text-sm ${colors.muted}`}>No sales found for this date range.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr className={`${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'} ${colors.muted}`}><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Metal</th><th className="px-4 py-3 text-right">Weight</th><th className="px-4 py-3 text-right">GST</th><th className="px-4 py-3 text-right">Grand Total</th></tr></thead><tbody>{salesReport.sales.map((sale) => <tr key={sale.id ?? sale.invoice_no} className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-4 font-medium">{sale.invoice_no}</td><td className="px-4 py-4">{sale.customer_name}<p className={`text-xs ${colors.muted}`}>{sale.customer_phone}</p></td><td className="px-4 py-4">{sale.item_name}</td><td className="px-4 py-4 capitalize">{sale.metal_type}</td><td className="px-4 py-4 text-right">{formatWeight(sale.weight_grams)}</td><td className="px-4 py-4 text-right">{formatCurrency(sale.gst_amount)}</td><td className="px-4 py-4 text-right font-semibold">{formatCurrency(sale.grand_total)}</td></tr>)}</tbody></table></div>}
              </div>

              <div className={`rounded-2xl border p-6 md:p-8 ${colors.card}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-xl font-semibold">Purchases Report</h2><p className={`mt-1 text-sm ${colors.muted}`}>All purchase records returned by the purchases report API.</p></div>
                  <span className={`rounded-full px-4 py-2 text-sm ${colors.iconBackground}`}>{purchasesReport?.total_purchases ?? 0} purchase(s)</span>
                </div>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                  <div className={`rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><p className={`text-sm ${colors.muted}`}>Total Purchases</p><h3 className="mt-2 text-2xl font-semibold">{reportsLoading && !purchasesReport ? '...' : (purchasesReport?.total_purchases ?? 0)}</h3></div>
                  <div className={`rounded-xl p-5 ${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'}`}><p className={`text-sm ${colors.muted}`}>Total Purchase Value</p><h3 className="mt-2 text-2xl font-semibold">{reportsLoading && !purchasesReport ? '...' : formatCurrency(purchasesReport?.total_purchase_value)}</h3></div>
                </div>
                {!purchasesReport ? <p className={`py-6 text-center text-sm ${colors.muted}`}>{reportsLoading ? 'Loading purchases report...' : 'Purchases report has not been loaded yet.'}</p> : !Array.isArray(purchasesReport.purchases) || purchasesReport.purchases.length === 0 ? <p className={`py-6 text-center text-sm ${colors.muted}`}>No purchases found.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead><tr className={`${dark ? 'bg-[#293958]' : 'bg-[#F8F1EB]'} ${colors.muted}`}><th className="px-4 py-3">Supplier</th><th className="px-4 py-3">Metal</th><th className="px-4 py-3 text-right">Weight</th><th className="px-4 py-3 text-right">Price / Gram</th><th className="px-4 py-3 text-right">Total Amount</th></tr></thead><tbody>{purchasesReport.purchases.map((purchase) => <tr key={purchase.id} className={`border-b ${dark ? 'border-[#35415B]' : 'border-[#EEE6E0]'}`}><td className="px-4 py-4 font-medium">{purchase.supplier_name}</td><td className="px-4 py-4 capitalize">{purchase.metal_type}</td><td className="px-4 py-4 text-right">{formatWeight(purchase.weight_grams)}</td><td className="px-4 py-4 text-right">{formatCurrency(purchase.price_per_gram)}</td><td className="px-4 py-4 text-right font-semibold">{formatCurrency(purchase.total_amount)}</td></tr>)}</tbody></table></div>}
              </div>
              <p className={`mt-5 text-xs ${colors.muted}`}>Sales reports are filtered by the selected start and end dates. The purchases report endpoint does not accept date parameters, so it displays all purchases returned by the backend.</p>
            </>
          ) : (
            <div className={`rounded-2xl border p-10 text-center ${colors.card}`}>
              <Gem className="mx-auto mb-4 text-[#C6A15B]" size={42} />
              <h2 className="text-2xl font-semibold">{activePage}</h2>
              <p className={`mt-2 text-sm ${colors.muted}`}>This section is not connected yet and is planned for a future improvement.</p>
              <button onClick={() => setActivePage('Dashboard')} className={`mt-6 rounded-xl px-5 py-3 text-sm font-medium ${colors.accent}`}>Back to Dashboard</button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
