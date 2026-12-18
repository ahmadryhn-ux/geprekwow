import { useState } from 'react'
import {
  ArrowLeft, ArrowRight, Boxes, ChartColumn, Check, ChevronRight, ClipboardList, LayoutDashboard, LogOut,
  Menu, ReceiptText, RotateCcw, Search, ShieldCheck, Sparkles, Store, Utensils, X,
} from 'lucide-react'
import { active, changeOrder, dateTime, money, paid, seed, stages, total } from './demo'
import { Brand, Empty, Modal, OrderInfo, Status } from './Common'
import { Inventory, MenuEditor } from './Management'
import { Assistant, Overview, Reports } from './Reports'
import './Admin.css'

const sections = [
  ['admin', 'Dashboard', LayoutDashboard, Overview],
  ['admin/pesanan', 'Pesanan', ClipboardList, Orders],
  ['admin/menu', 'Kelola Menu', Utensils, MenuEditor],
  ['admin/transaksi', 'Transaksi', ReceiptText, Orders],
  ['admin/stok', 'Stok Bahan', Boxes, Inventory],
  ['admin/laporan', 'Laporan Penjualan', ChartColumn, Reports],
  ['admin/asisten', 'AI Business Assistant', Sparkles, Assistant],
]

function Login({ login }) {
  const [error, setError] = useState(false)
  function submit(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    if (data.get('user').trim() === 'admin' && data.get('password') === 'wow123') login()
    else setError(true)
  }
  return <main className="login">
    <form className="panel stack" onSubmit={submit}>
      <Brand/>
      <h1>Masuk Admin</h1>
      <div className="hint"><b className="row"><ShieldCheck size={18}/>Akun demo</b>
        <p className="my-1">Username <b>admin</b> · Kata sandi <b>wow123</b></p>
        <small>Simulasi lokal. Jangan gunakan kata sandi pribadi.</small>
      </div>
      <label>Username<input className="field" name="user" placeholder="Username admin" autoComplete="off" required/></label>
      <label>Kata sandi<input type="password" className="field" name="password" placeholder="Kata sandi demo" required autoComplete="off"/></label>
      {error && <p className="warning" role="alert">Username atau kata sandi salah.</p>}
      <button className="btn">Masuk <ArrowRight size={17}/></button>
      <button type="button" className="btn light" onClick={login}>Gunakan Akun Demo</button>
      <a href="#menu" className="row justify-center muted"><ArrowLeft size={17}/>Kembali ke menu</a>
    </form>
  </main>
}

export default function Admin(props) {
  const [logged, setLogged] = useState(() => sessionStorage.getItem('wow-admin') === 'demo')
  const [open, setOpen] = useState(false)
  const [reset, setReset] = useState(false)
  const [key, title, , Screen] = sections.find(s => s[0] === props.page) || sections[0]
  const pending = props.data.orders.filter(active).length
  function login() {
    sessionStorage.setItem('wow-admin', 'demo')
    setLogged(true)
  }
  function logout() {
    sessionStorage.removeItem('wow-admin')
    setLogged(false)
    setOpen(false)
    location.hash = 'admin'
  }
  if (!logged) return <Login login={login}/>
  return <div className="admin">
    {open && <button className="scrim" aria-label="Tutup menu" onClick={() => setOpen(false)}/>}
    <aside className={open ? 'visible' : ''}>
      <div className="line"><Brand/><button className="icon mobile-btn" aria-label="Tutup navigasi" onClick={() => setOpen(false)}><X/></button></div>
      <small>ADMIN RESTORAN</small>
      <nav aria-label="Admin">
        {sections.map(([id, text, Icon]) => <a key={id} href={'#' + id} aria-current={key === id ? 'page' : undefined}
          onClick={() => setOpen(false)}><Icon size={19}/>{text}
          {id === 'admin/pesanan' && pending > 0 && <span>{pending}</span>}
        </a>)}
      </nav>
      <div className="mt-auto">
        <a href="#menu"><Store size={19}/>Menu Pelanggan</a>
        <button onClick={() => { setOpen(false); setReset(true) }}><RotateCcw size={19}/>Atur Ulang Demo</button>
        <button onClick={logout}><LogOut size={19}/>Keluar</button>
      </div>
    </aside>
    <main>
      <header className="row">
        <button className="icon mobile-btn" aria-label="Buka navigasi" onClick={() => setOpen(true)}><Menu/></button>
        <h1 className="grow">{title}</h1>
        <span className="demo-mark">Demo lokal</span>
        <a className="icon" href="#menu" title="Menu Pelanggan" aria-label="Menu Pelanggan"><Store/></a>
      </header>
      <div className="admin-body stack"><Screen key={key} {...props}/></div>
    </main>
    {reset && <Modal title="Atur ulang demo?" close={() => setReset(false)}>
      <div className="padded stack">
        <p>Menu, stok, dan transaksi akan kembali ke data contoh 14 hari terakhir. Semua perubahan, pesanan, favorit, dan keranjang GeprekWOW di browser ini akan hilang.</p>
        <button className="btn" onClick={() => {
          if (props.update(() => seed(), 'Data demo dipulihkan')) {
            setReset(false)
            location.hash = 'admin'
          }
        }}>Ya, Atur Ulang</button>
        <button className="btn light" onClick={() => setReset(false)}>Batal</button>
      </div>
    </Modal>}
  </div>
}

function Orders({ page, data, update }) {
  const transactions = page === 'admin/transaksi'
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(12)
  const [id, setId] = useState('')
  const [cancel, setCancel] = useState(false)
  const order = data.orders.find(o => o.id === id)
  const status = o => o.status === 'Dibatalkan' ? o.status : paid(o) ? 'Lunas' : 'Belum lunas'
  const filters = transactions ? ['Lunas','Belum lunas'] : stages
  const filtered = data.orders.filter(o =>
    (filter === 'Semua' || (transactions ? status(o) : o.status) === filter) &&
    ('#' + o.id + ' ' + o.name + ' ' + o.method).toLowerCase().includes(query.trim().toLowerCase()))
  function close() { setId(''); setCancel(false) }
  function change(action) {
    if (update(d => changeOrder(d, id, action), action === 'pay' ? 'Pembayaran dikonfirmasi' : 'Pesanan diperbarui')) close()
  }
  return <>
    <div className="line toolbar">
      <label className="search"><Search size={18}/>
        <input aria-label="Cari pesanan" placeholder="Cari nomor atau nama..." value={query} onChange={e => setQuery(e.target.value)}/>
      </label>
      <select className="field" aria-label="Filter status" value={filter} onChange={e => { setFilter(e.target.value); setLimit(12) }}>
        {['Semua', ...filters, 'Dibatalkan'].map(f => <option key={f}>{f}</option>)}
      </select>
    </div>
    <div className="panel list">
      {filtered.slice(0, limit).map(o => <button className="record" onClick={() => setId(o.id)} key={o.id}>
        <div><b>#{o.id} · {o.name}</b><small>{dateTime(o.created)} · {o.type}{o.table && ' ' + o.table}</small></div>
        <div><b>{money(total(o.lines))}</b><small>{o.method} · {transactions ? o.status : status(o)}</small></div>
        <Status value={transactions ? status(o) : o.status}/><ChevronRight size={17}/>
      </button>)}
      {!filtered.length && <Empty icon={Search} title="Tidak ada hasil" text="Periksa kata kunci atau filter status."/>}
      {limit < filtered.length && <button className="btn light more" onClick={() => setLimit(limit + 12)}>Tampilkan Lagi</button>}
    </div>

    {order && <Modal title={'Pesanan #' + order.id} close={close}>
      <div className="padded stack">
        <div className="line"><small>{dateTime(order.created)}</small><Status value={order.status}/></div>
        <OrderInfo order={order}/>
        {active(order) && (cancel ? <>
          <p className="hint">Batalkan pesanan ini? Stok bahan akan dikembalikan dan transaksi dikeluarkan dari laporan.</p>
          <button className="btn" onClick={() => change('cancel')}>Ya, Batalkan Pesanan</button>
          <button className="btn light" onClick={() => setCancel(false)}>Kembali</button>
        </> : <>
          {!paid(order) && <button className="btn light" onClick={() => change('pay')}><Check size={16}/>Konfirmasi Pembayaran Tunai</button>}
          <button className="btn" disabled={!paid(order) && order.status === 'Siap'} onClick={() => change('next')}>
            {({ Baru:'Proses Pesanan', Diproses:'Tandai Siap', Siap:'Selesaikan Pesanan' })[order.status]}<ArrowRight size={17}/>
          </button>
          <button className="warning" onClick={() => setCancel(true)}>Batalkan Pesanan</button>
        </>)}
      </div>
    </Modal>}
  </>
}
