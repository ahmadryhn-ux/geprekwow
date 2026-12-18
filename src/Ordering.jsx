import { useState } from 'react'
import {
  ArrowRight, Banknote, Check, ChefHat, CircleCheck, ClipboardCheck, Flame, QrCode,
  ShoppingBag, Store, Utensils, Wallet,
} from 'lucide-react'
import { cartError, cartLines, dateTime, money, paid, picture, placeOrder, spicy, stages, total } from './demo'
import { Empty, ItemInfo, Modal, OrderInfo, Stepper } from './Common'

export function Product({ data, update, item, close }) {
  const hot = spicy(item)
  const [level, setLevel] = useState(hot ? 1 : null)
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)
  const entry = { id: item.id, qty, note: note.trim(), level }
  const index = data.cart.findIndex(i => i.id === entry.id && i.note === entry.note && i.level === level)
  const cart = index === -1 ? [...data.cart, entry] :
    data.cart.map((line, i) => i === index ? { ...line, qty: line.qty + qty } : line)
  const error = cartError(cartLines({ ...data, cart }), data.stock)
  return <Modal title="Detail Menu" close={close}>
    <div className="padded stack">
      <img src={picture(item.image)} alt={item.name} className="detail-photo"/>
      <div><div className="line"><h2>{item.name}</h2><strong className="price">{money(item.price)}</strong></div>
        <p className="muted mt-1">{item.description}</p></div>
      {hot && <div>
        <div className="line"><b className="row"><Flame size={18} color="var(--red)"/>Level pedas</b>
          <small>{['Tanpa sambal', 'Ringan', 'Sedang', 'Pedas', 'Ekstra pedas', 'Super pedas'][level]}</small>
        </div>
        <div className="choice heat">{[0,1,2,3,4,5].map(l =>
          <button key={l} aria-label={'Level ' + l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l}</button>)}
        </div>
      </div>}
      <label>Catatan <span className="muted">(opsional)</span>
        <input className="field" value={note} maxLength="120" onChange={e => setNote(e.target.value)} placeholder="Contoh: sambal dipisah"/>
      </label>
      <div className="line"><b>Jumlah</b><Stepper qty={qty} change={setQty}/></div>
      {error && <p className="warning">{error}</p>}
    </div>
    <div className="modal-foot">
      <button className="btn full" disabled={!!error} onClick={() => {
        if (update({ cart }, 'Ditambahkan ke keranjang')) close()
      }}><ShoppingBag size={19}/>Tambah ke Keranjang · {money(item.price * qty)}</button>
    </div>
  </Modal>
}

function Cart({ data, update, lines }) {
  function change(index, qty) {
    const cart = data.cart.map((line, i) => index === i ? { ...line, qty } : line).filter(i => i.qty)
    update({ cart })
  }
  return lines.map((line, i) => <div key={i} className="row cart-line">
    <img src={picture(line.image)} alt="" className="thumb"/>
    <div className="grow min-w-0">
      <ItemInfo item={line}/>
      {!line.enabled && <small className="warning">Tidak tersedia</small>}
      <div className="line mt-2"><strong className="price">{money(line.price * line.qty)}</strong>
        <Stepper qty={line.qty} change={qty => change(i, qty)} remove/>
      </div>
    </div>
  </div>)
}

function Choices({ choices, value, change }) {
  return <div className="choice">{choices.map(([label, Icon]) =>
    <button key={label} type="button" aria-pressed={label === value} onClick={() => change(label)}>
      <Icon size={18}/>{label}
    </button>)}</div>
}

export function Basket({ data, update, close, show }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [table, setTable] = useState('')
  const [method, setMethod] = useState('Tunai')
  const [type, setType] = useState('Makan di tempat')
  const lines = cartLines(data)
  const cash = method === 'Tunai'
  const dine = type === 'Makan di tempat'
  const error = cartError(lines, data.stock)
  function submit(e) {
    e.preventDefault()
    if (error) return
    if (!step || (!cash && step === 1)) return setStep(step + 1)
    const details = { name, table: dine ? table.trim() : '', method, type }
    const result = update(current => placeOrder(current, details))
    if (result) show(result.orders[0])
  }
  return <Modal drawer key={step} title={['Keranjang', 'Checkout', 'Simulasi QRIS'][step]} close={close}
    back={step ? () => setStep(step - 1) : null}>
    {!lines.length ? <Empty icon={ShoppingBag} title="Keranjang masih kosong" text="Pilih menu dulu, yuk!">
      <a href="#menu" className="btn" onClick={close}>Lihat Menu</a>
    </Empty> :
      <form onSubmit={submit} className="flex flex-col grow">
        <div className="padded stack grow">
          {step === 0 && <Cart {...{ data, update, lines }}/>}
          {step === 1 && <>
            <label>Nama pemesan<input required pattern=".*\S.*" className="field" maxLength="40" placeholder="Nama kamu"
              value={name} onChange={e => setName(e.target.value)}/></label>
            <div><b>Jenis pesanan</b>
              <Choices choices={ [['Makan di tempat', Utensils], ['Bungkus', ShoppingBag]] } value={type} change={setType}/>
            </div>
            {dine && <label>Nomor meja<input required className="field" pattern="[1-9][0-9]{0,2}" title="Nomor meja 1 sampai 999" inputMode="numeric"
              maxLength="3" value={table} onChange={e => setTable(e.target.value)} placeholder="Contoh: 5"/></label>}
            <div><b>Metode pembayaran</b>
              <Choices choices={ [['Tunai', Banknote], ['QRIS', QrCode]] } value={method} change={setMethod}/>
              <p className="muted mt-2">{cash ? 'Bayar di kasir dengan menunjukkan nomor pesanan.' : 'Simulasi demo tanpa pembayaran sungguhan.'}</p>
            </div>
            <b>Ringkasan pesanan</b>
            {lines.map((l, i) => <div className="line" key={i}>
              <span>{l.qty} × {l.name}{l.level != null && ' · Lv. ' + l.level}</span>
              <b>{money(l.price * l.qty)}</b>
            </div>)}
          </>}

          {step === 2 && <div className="qr">
            <h2>GeprekWOW</h2>
            <QrCode size={180} strokeWidth={1.4}/>
            <strong className="price">{money(total(lines))}</strong>
            <p>Kode ini hanya ilustrasi dan tidak bisa dipindai. Tekan tombol di bawah untuk menyimulasikan pembayaran berhasil.</p>
          </div>}
          {error && <p className="warning">{error}</p>}
        </div>
        <div className="modal-foot stack">
          <div className="line text-base"><b>Total pembayaran</b><b>{money(total(lines))}</b></div>
          <button className="btn full" disabled={!!error}>
            {step === 0 ? 'Checkout' : step === 2 ? 'Simulasikan Pembayaran' : cash ? 'Buat Pesanan' : 'Lanjut ke QRIS'}
            <ArrowRight size={18}/>
          </button>
        </div>
      </form>}
  </Modal>
}

export function Tracker({ order, close }) {
  const current = stages.indexOf(order.status)
  return <Modal title={'Pesanan #' + order.id} close={close}>
    <div className="padded stack">
      <div className="text-center">
        <h2>{['Pesanan diterima!', 'Sedang dimasak', 'Siap diambil!', 'Pesanan selesai'][current] || 'Pesanan dibatalkan'}</h2>
        <small>{dateTime(order.created)}</small>
      </div>
      {current >= 0 && <div className="steps">
        {[ClipboardCheck, ChefHat, Store, CircleCheck].map((Icon, i) =>
          <span className={i <= current ? 'done' : ''} key={i}><i><Icon size={19}/></i>{stages[i]}</span>)}
      </div>}
      {current >= 0 && !paid(order) && <div className="hint row"><Wallet size={19}/>Tunjukkan nomor pesanan dan bayar di kasir.</div>}
      <OrderInfo order={order}/>
    </div>
    <div className="modal-foot"><a className="btn full" href="#pesanan" onClick={close}><Check size={18}/>Pesanan Saya</a></div>
  </Modal>
}
