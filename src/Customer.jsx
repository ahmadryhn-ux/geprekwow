import { useRef, useState } from 'react'
import {
  ArrowDownUp, ArrowRight, ChevronDown, ChevronRight, Flame, Heart, LayoutGrid,
  Plus, ReceiptText, Search, SearchX, ShoppingBag, UserRound, X,
} from 'lucide-react'
import { active, available, categories, count, dateTime, money, picture, total } from './demo'
import { Brand, Empty, Status } from './Common'
import Hero from './Hero'
import { Basket, Product, Tracker } from './Ordering'

const navigation = [
  ['menu', 'Menu', LayoutGrid], ['pesanan', 'Pesanan Saya', ReceiptText], ['favorit', 'Favorit', Heart],
]
const options = ['Semua Menu', ...categories]
const marks = ['', '🍗', '🍱', '🍟', '🥤']

function Header({ page, qty, cart, ongoing }) {
  return <header className="store-header">
    <div className="wrap">
      <Brand/>
      <nav aria-label="Pelanggan">{navigation.map(([key, title, Icon]) =>
        <a key={key} href={'#' + key} onClick={() => window.scrollTo(0, 0)} aria-current={page === key ? 'page' : undefined}>
          <Icon size={19}/>{title}{key === 'pesanan' && ongoing > 0 && <i aria-label="Pesanan aktif"/>}
        </a>)}
      </nav>
      <div className="actions">
        <a href="#admin" className="row"><UserRound size={19}/>Admin</a>
        <span className="separator"/>
        <button className="btn cart-button" onClick={cart} aria-label={'Keranjang, ' + qty + ' item'}>
          <ShoppingBag size={19}/><span>Keranjang</span><b>{qty}</b>
        </button>
      </div>
    </div>
  </header>
}

function Card({ item, liked, favorite, open, soldOut }) {
  return <article className="product">
    <button className="open-product" onClick={open} disabled={soldOut} aria-label={'Pilih ' + item.name}>
      <div className="product-image">
        <img alt="" src={picture(item.image)}/>
        {soldOut ? <span className="sold">Habis</span> : item.badge &&
          <span className={'label ' + (item.badge === 'Terlaris' ? 'hot' : '')}>
            {item.badge === 'Terlaris' && <Flame size={15} fill="currentColor"/>}{item.badge}
          </span>}
      </div>
      <div className="product-info">
        <h3>{item.name}</h3><p>{item.description}</p>
        <div className="line"><strong className="price">{money(item.price)}</strong>
          <span className="add"><Plus size={21} strokeWidth={2.5}/></span>
        </div>
      </div>
    </button>
    <button className="heart" onClick={favorite} aria-pressed={liked}
      aria-label={(liked ? 'Hapus dari favorit ' : 'Favoritkan ') + item.name}>
      <Heart size={19} fill={liked ? 'currentColor' : 'none'}/>
    </button>
  </article>
}

function AllOrders({ orders, show }) {
  return <section className="content">
    <h1>Pesanan Saya</h1>
    {!orders.length ? <Empty icon={ReceiptText} title="Belum ada pesanan" text="Pesanan yang kamu buat akan muncul di sini.">
      <a href="#menu" className="btn">Lihat Menu <ArrowRight/></a>
    </Empty> : <div className="stack">
      {orders.map(order => <button key={order.id} className="panel stack text-left" onClick={() => show(order)}>
        <div className="line"><b>#{order.id} · {dateTime(order.created)}</b><Status value={order.status}/></div>
        <div className="row"><img src={picture(order.lines[0].image)} alt="" className="thumb"/>
          <div className="grow min-w-0"><b>{order.lines[0].name}</b><small>{count(order.lines)} item · {order.type}</small></div>
          <strong>{money(total(order.lines))}</strong><ChevronRight size={18}/>
        </div>
      </button>)}
    </div>}
  </section>
}

function Catalog({ data, update, favoritesOnly, select }) {
  const [category, setCategory] = useState(options[0])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('')
  const section = useRef(null)
  const { menu, favorites, stock } = data
  const filtered = menu.filter(item =>
    (!favoritesOnly || favorites.includes(item.id)) &&
    (category === options[0] || category === item.category) &&
    (item.name + ' ' + item.description).toLowerCase().includes(search.toLowerCase().trim())
  )
  if (sort === 'az') filtered.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'low' || sort === 'high') filtered.sort((a, b) => (a.price - b.price) * (sort === 'low' ? 1 : -1))
  function reset() {
    setCategory(options[0])
    setSearch('')
    setSort('')
  }
  function favorite(id) {
    const liked = favorites.includes(id)
    update({ favorites: liked ? favorites.filter(f => f !== id) : [...favorites, id] },
      liked ? 'Dihapus dari favorit' : 'Ditambahkan ke favorit')
  }
  return <>
    {!favoritesOnly && <Hero menu={menu} browse={() => {
      reset()
      section.current.scrollIntoView({ behavior: 'smooth' })
    }}/>}
    <section ref={section} className="catalog">
      <div className="catalog-bar">
        <h2>{favoritesOnly ? 'Menu Favorit' : 'Menu Kami'}
          <svg viewBox="0 0 27 27" fill="none" aria-hidden="true">
            <path d="m4 12 2-9m5 13 9-10m-6 17 10-3" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
          </svg>
        </h2>
        <div className="tools">
          <label className="search"><Search size={19}/>
            <input placeholder="Cari menu favoritmu..." aria-label="Cari menu" value={search} onChange={e => setSearch(e.target.value)}/>
            {search && <button aria-label="Hapus pencarian" onClick={() => setSearch('')}><X size={17}/></button>}
          </label>
          <label className={'sort row' + (sort ? ' chosen' : '')}>
            <ArrowDownUp size={17}/><span>{({low: 'Termurah', high: 'Termahal', az: 'A–Z'})[sort] || 'Urutkan'}</span><ChevronDown size={16}/>
            <select aria-label="Urutkan menu" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="">Urutan awal</option><option value="low">Harga terendah</option>
              <option value="high">Harga tertinggi</option><option value="az">Nama A–Z</option>
            </select>
          </label>
        </div>
      </div>
      <div className="chips">
        {options.map((option, i) => <button key={option} aria-pressed={category === option}
          onClick={() => setCategory(option)}>
          {i ? <span aria-hidden="true">{marks[i]}</span> : <LayoutGrid size={17}/>}
          {option}
        </button>)}
      </div>
      <div className="product-grid">{filtered.map(item => <Card key={item.id} item={item}
        liked={favorites.includes(item.id)} favorite={() => favorite(item.id)} soldOut={!available(item, stock)}
        open={() => select(item.id)}/>)}</div>
      {filtered.length === 0 && (favoritesOnly && favorites.length === 0 ?
        <Empty icon={Heart} title="Belum ada favorit" text="Ketuk ikon hati pada menu yang kamu suka.">
          <a className="btn" href="#menu">Pilih Menu</a>
        </Empty> :
        <Empty icon={SearchX} title="Menu tidak ditemukan" text="Coba kata kunci atau kategori lain.">
          <button className="btn light" onClick={reset}>Atur Ulang</button>
        </Empty>)}
    </section>
  </>
}

export default function Customer({ data, update, page }) {
  const [modal, setModal] = useState(null)
  const orders = data.orders.filter(o => o.mine)
  const order = orders.find(o => o.id === modal?.order)
  const product = data.menu.find(item => item.id === modal?.item)
  const close = () => setModal(null)
  const cart = () => setModal({ cart: true })
  const show = o => setModal({ order: o.id })
  const props = { data, update, close }
  return <>
    <Header page={page} qty={count(data.cart)} cart={cart} ongoing={orders.filter(active).length}/>
    <main className="wrap shop">
      {page === 'pesanan' ? <AllOrders orders={orders} show={show}/> :
        <Catalog data={data} update={update} favoritesOnly={page === 'favorit'} select={item => setModal({item})}/>}
    </main>
    <footer className="wrap line"><Brand/><small>© 2026 GeprekWOW · Demo UAS MPPL</small></footer>
    {product && <Product {...props} item={product}/>}
    {modal?.cart && <Basket {...props} show={show}/>}
    {order && <Tracker order={order} close={close}/>}
  </>
}
