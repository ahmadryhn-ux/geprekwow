import { useState } from 'react'
import { Check, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { active, available, catalog, categories, money, picture, spicy } from './demo'
import { Empty, Modal, Status } from './Common'

function Management({ data, update, inventory }) {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')
  const kind = inventory ? 'Bahan' : 'Menu'
  const key = inventory ? 'stock' : 'menu'
  const items = data[key]
  const matches = items.filter(i => i.name.toLowerCase().includes(query.trim().toLowerCase()))
  const editing = !!selected?.id
  const inUse = inventory && editing && (data.menu.some(item => item.recipe[selected.id]) ||
    data.orders.some(o => active(o) && o.lines.some(line => line.recipe[selected.id])))
  function close() {
    setError('')
    setRemoving(false)
    setSelected(null)
  }
  function edit(fields) {
    setSelected({ ...selected, ...fields })
    setError('')
  }
  function save(e) {
    e.preventDefault()
    const name = selected.name.trim()
    if (!name) return setError('Nama tidak boleh kosong.')
    if (items.some(i => i.id !== selected.id && i.name.toLowerCase() === name.toLowerCase()))
      return setError('Nama ini sudah dipakai.')
    const item = { ...selected, name, id: selected.id || crypto.getRandomValues(new Uint32Array(3)).join('-') }
    const changes = {}
    if (inventory) {
      item.unit = item.unit.trim()
      item.min = Number(item.min)
      item.qty = Number(item.qty)
      if (!item.unit) return setError('Satuan harus diisi.')
    } else {
      item.recipe = Object.fromEntries(Object.entries(item.recipe).filter(([, v]) => v > 0))
      if (!Object.keys(item.recipe).length) return setError('Isi takaran minimal satu bahan.')
      item.price = Number(item.price)
      item.description = item.description.trim()
      if (!item.description) return setError('Deskripsi harus diisi.')
      if (editing) changes.cart = data.cart.map(entry => entry.id !== item.id ? entry :
        { ...entry, level: spicy(item) ? entry.level ?? 1 : null })
    }
    changes[key] = editing ? items.map(i => i.id === item.id ? item : i) : [...items, item]
    if (update(changes, kind + ' disimpan')) close()
  }
  function remove() {
    const changes = { [key]: items.filter(i => i.id !== selected.id) }
    if (!inventory) {
      changes.cart = data.cart.filter(i => i.id !== selected.id)
      changes.favorites = data.favorites.filter(id => id !== selected.id)
    }
    if (update(changes, kind + ' dihapus')) close()
  }
  return <>
    <div className="toolbar line">
      <label className="search"><Search size={18}/>
        <input placeholder={'Cari ' + kind.toLowerCase() + '...'} value={query} onChange={e => setQuery(e.target.value)}/>
      </label>
      <button className="btn" onClick={() => setSelected(inventory ?
        { name:'', unit:'', qty:0, min:5 } :
        { name:'', category:categories[0], recipe:{}, description:'', price:'', image:'original', enabled:true })}>
        <Plus size={18}/>Tambah {kind}
      </button>
    </div>
    <div className="panel list">
      {matches.map(item => {
        const qty = inventory ? item.qty : available(item, data.stock)
        return <button key={item.id} className="record" onClick={() => setSelected(item)}>
          <div className="row">
            {!inventory && <img src={picture(item.image)} alt="" className="thumb"/>}
            <div><b>{item.name}</b><small>{inventory ? 'Batas minimum ' + item.min + ' ' + item.unit : item.category}</small></div>
          </div>
          <div><b>{inventory ? qty + ' ' + item.unit : money(item.price)}</b>
            {!inventory && <small>{qty} porsi</small>}</div>
          <Status value={inventory ? (!qty ? 'Habis' : qty <= item.min ? 'Menipis' : 'Aman') :
            !item.enabled ? 'Nonaktif' : qty ? 'Tersedia' : 'Habis'}/>
          <Pencil size={16}/>
        </button>
      })}
      {!matches.length && <Empty icon={Search} title={kind + ' tidak ditemukan'}/>}
    </div>
    {selected && <Modal title={(removing ? 'Hapus ' : editing ? 'Edit ' : 'Tambah ') + kind} close={close} wide={!inventory && !removing}>
      {removing ? <div className="padded stack">
        <p>Hapus <b>{selected.name}</b>? {inventory ? '' : 'Item ini juga akan dihapus dari keranjang dan favorit.'} Riwayat transaksi tetap tersimpan.</p>
        <button className="btn" onClick={remove}>Ya, Hapus</button>
        <button className="btn light" onClick={() => setRemoving(false)}>Kembali</button>
      </div> : <form onSubmit={save}>
        <div className="padded stack">
          <label>Nama {kind.toLowerCase()}<input className="field" required maxLength="45" value={selected.name}
            onChange={e => edit({ name:e.target.value })}/></label>
          {inventory ? <>
            <label>Satuan<input className="field" required maxLength="14" value={selected.unit} disabled={inUse}
              placeholder="gram, potong, porsi" onChange={e => edit({ unit:e.target.value })}/></label>
            <div className="pair">
              <label>Jumlah stok<input className="field" type="number" required min="0" max="10000000"
                value={selected.qty} onChange={e => edit({ qty:e.target.value })}/></label>
              <label>Batas minimum<input className="field" type="number" required min="0" max="10000000"
                value={selected.min} onChange={e => edit({ min:e.target.value })}/></label>
            </div>
            {inUse && <small>Bahan yang dipakai dalam resep atau pesanan aktif tidak bisa dihapus atau diubah satuannya.</small>}
          </> : <Details item={selected} stock={data.stock} edit={edit}/>}
        </div>
        <div className="modal-foot">
          {error && <p className="warning mb-3" role="alert">{error}</p>}
          <div className="row">
            {editing && !inUse && <button type="button" className="btn light" onClick={() => setRemoving(true)}><Trash2 size={16}/>Hapus</button>}
            <button className="btn grow"><Check size={18}/>Simpan</button>
          </div>
        </div>
      </form>}
    </Modal>}
  </>
}

function Details({ item, edit, stock }) {
  return <>
    <div className="pair">
      <label>Harga (Rp)<input className="field" type="number" min="1" max="9999999" required value={item.price} onChange={e => edit({ price:e.target.value })}/></label>
      <label>Kategori<select className="field" value={item.category} onChange={e => edit({ category:e.target.value })}>
        {categories.map(c => <option key={c}>{c}</option>)}
      </select></label>
    </div>
    <label>Deskripsi<textarea className="field" required maxLength="150" value={item.description} onChange={e => edit({ description:e.target.value })}/></label>
    <label className="row"><input type="checkbox" checked={item.enabled} onChange={e => edit({ enabled:e.target.checked })}/>Aktifkan penjualan menu</label>
    <div><b>Foto menu</b>
      <div className="photos">{catalog.map(i => <button key={i.id} type="button" aria-pressed={item.image === i.image} onClick={() => edit({ image:i.image })}>
        <img alt={i.name} src={picture(i.image)}/>
      </button>)}</div>
    </div>
    <div><h3>Resep per porsi</h3><small>Isi bahan yang digunakan saja. Stok berkurang otomatis saat checkout.</small></div>
    <div className="pair recipe">
      {stock.map(s => <label key={s.id}>{s.name} ({s.unit})
        <input placeholder="0" className="field" type="number" min="0" max="100000" value={item.recipe[s.id] || ''}
          onChange={e => edit({ recipe:{ ...item.recipe, [s.id]: Number(e.target.value) } })}/>
      </label>)}
    </div>
  </>
}

export function Inventory(props) { return <Management {...props} inventory/> }
export function MenuEditor(props) { return <Management {...props}/> }
