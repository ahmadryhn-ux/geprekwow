import { useEffect, useRef } from 'react'
import { ArrowLeft, Minus, Plus, Trash2, X } from 'lucide-react'
import { money, paid, picture, total } from './demo'

export function Brand() {
  return <a href="#menu" aria-label="GeprekWOW" className="brand" onClick={() => window.scrollTo(0, 0)}>
    <img src="/ayam.svg" alt=""/><span>Geprek<b>WOW</b></span>
  </a>
}

export function Modal({ title, children, close, back, drawer = false, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog aria-label={title} ref={ref} className={drawer ? 'drawer' : wide ? 'wide' : ''}
    onCancel={e => { e.preventDefault(); close() }}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="modal-inner">
      <div className="modal-title row">
        {back && <button className="icon" aria-label="Kembali" onClick={back}><ArrowLeft/></button>}
        <h2 className="grow">{title}</h2>
        <button className="icon" aria-label="Tutup" onClick={close}><X/></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function Empty({ icon: Icon, title, text, children }) {
  return <div className="empty">
    <span><Icon size={32}/></span><h3>{title}</h3>
    {text && <p>{text}</p>}{children}
  </div>
}

export function Stepper({ qty, change, remove }) {
  return <div className="stepper">
    <button aria-label={qty === 1 && remove ? 'Hapus item' : 'Kurangi jumlah'} type="button"
      disabled={qty === 1 && !remove} onClick={() => change(qty - 1)}>
      {qty === 1 && remove ? <Trash2 size={16}/> : <Minus size={17}/>}
    </button>
    <b>{qty}</b>
    <button aria-label="Tambah jumlah" type="button" disabled={qty >= 99} onClick={() => change(qty + 1)}><Plus size={17}/></button>
  </div>
}

export function ItemInfo({ item }) {
  return <div className="grow min-w-0">
    <strong>{item.name}</strong>
    {item.level != null && <small>Level {item.level}{item.level === 0 && ' · Tanpa sambal'}</small>}
    {item.note && <small className="italic">“{item.note}”</small>}
  </div>
}

export function Status({ value }) {
  const color = ['Lunas','Selesai','Tersedia','Aman'].includes(value) ? 'green'
    : ['Siap','Diproses'].includes(value) ? 'blue' : ['Baru','Belum lunas','Menipis'].includes(value) ? 'amber' : 'red'
  return <span className={'status ' + color}>{value}</span>
}

export function OrderInfo({ order }) {
  return <>
    <div className="line"><b>{order.name}</b><span>{order.type}{order.table && ' · Meja ' + order.table}</span></div>
    <div className="order-items">
      {order.lines.map((line, i) => <div key={i} className="row">
        <img className="thumb" alt="" src={picture(line.image)}/>
        <ItemInfo item={line}/>
        <span>×{line.qty}</span><b>{money(line.price * line.qty)}</b>
      </div>)}
    </div>
    <div className="line"><span>{order.method}{order.method === 'QRIS' && ' (simulasi)'}</span>
      <Status value={paid(order) ? 'Lunas' : order.status === 'Dibatalkan' ? 'Batal' : 'Belum lunas'}/></div>
    <div className="line text-base"><b>Total</b><strong className="price">{money(total(order.lines))}</strong></div>
  </>
}
