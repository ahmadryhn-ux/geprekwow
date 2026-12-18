import { useState } from 'react'
import {
  ArrowRight, Boxes, ChartColumn, ChevronRight, ClipboardList, ReceiptText, Send, Sparkles, Wallet,
} from 'lucide-react'
import { active, dateTime, money, picture, report, total, usage } from './demo'
import { Status } from './Common'

function Metrics({ entries }) {
  return <div className="metrics">{entries.map(([label, value, Icon, href]) =>
    <a href={href} className="panel" key={label}>
      <div className="row"><Icon size={19}/>{label}</div>
      <strong>{value}</strong>
    </a>
  )}</div>
}

function Chart({ series, revenue }) {
  const max = Math.max(1, ...series.map(p => p.value))
  const [index, setIndex] = useState(series.length - 1)
  const point = series[index]
  const label = day => new Date(day).toLocaleDateString('id-ID', { day:'numeric', month:'short' })
  return <section className="panel chart">
    <div className="line"><h2>Penjualan</h2><b>{money(revenue)}</b></div>
    <small>{label(series[0].day)} – {label(series.at(-1).day)} · Transaksi lunas</small>
    <div className="bars">
      {series.map((p, i) => <button key={p.day} onClick={() => setIndex(i)} aria-pressed={index === i}
        title={label(p.day) + ' · ' + money(p.value)} aria-label={label(p.day) + ' ' + money(p.value)}>
        <span style={{ height: (p.value / max) * 100 + '%' }}/>
        <small>{series.length <= 7 ? new Date(p.day).toLocaleDateString('id-ID', { weekday:'short' }) : (i % 5 ? '' : new Date(p.day).getDate())}</small>
      </button>)}
    </div>
    <div className="hint line"><span>{label(point.day)} · {point.count} transaksi</span><b>{money(point.value)}</b></div>
  </section>
}

function Ranking({ items }) {
  return <section className="panel stack">
    <h2>Menu Terlaris</h2>
    {!items.length && <p className="muted">Belum ada penjualan.</p>}
    {items.map(item => <div key={item.id} className="row">
      <img className="thumb" src={picture(item.image)} alt=""/>
      <div className="grow"><b>{item.name}</b><small>{item.qty} terjual</small></div>
      <b>{money(item.value)}</b>
    </div>)}
  </section>
}

export function Overview({ data }) {
  const today = report(data.orders, 1)
  const week = report(data.orders)
  const ongoing = data.orders.filter(active)
  const low = data.stock.filter(i => i.qty <= i.min)
  return <>
    <Metrics entries={[
      ['Pendapatan hari ini', money(today.revenue), Wallet, '#admin/laporan'],
      ['Lunas hari ini', today.sales.length, ReceiptText, '#admin/transaksi'],
      ['Pesanan aktif', ongoing.length, ClipboardList, '#admin/pesanan'],
      ['Stok menipis', low.length, Boxes, '#admin/stok'],
    ]}/>
    <div className="dash-grid"><Chart {...week}/><Ranking items={week.popular.slice(0,4)}/></div>
    <div className="dash-grid">
      <section className="panel stack">
        <div className="line"><h2>Pesanan Aktif</h2><a href="#admin/pesanan" className="link">Lihat semua <ChevronRight size={16}/></a></div>
        {!ongoing.length && <small>Semua pesanan sudah ditangani.</small>}
        {ongoing.slice(0,5).map(o => <div key={o.id} className="line">
          <div><b>#{o.id} · {o.name}</b><small>{dateTime(o.created)} · {money(total(o.lines))}</small></div><Status value={o.status}/>
        </div>)}
      </section>
      <section className="panel stack">
        <div className="line"><h2>Stok Menipis</h2><a href="#admin/stok" className="link">Kelola <ChevronRight size={16}/></a></div>
        {!low.length && <small>Semua bahan di atas batas minimum.</small>}
        {low.slice(0,4).map(s => <div className="line" key={s.id}><b>{s.name}</b><span>{s.qty} {s.unit}</span></div>)}
        <a href="#admin/asisten" className="btn light mt-auto"><Sparkles size={18}/>Analisis Stok</a>
      </section>
    </div>
  </>
}

export function Reports({ data }) {
  const [days, setDays] = useState(7)
  const results = report(data.orders, days)
  const { sales, revenue, popular } = results
  const cash = sales.filter(o => o.method === 'Tunai').reduce((sum, o) => sum + total(o.lines), 0)
  return <>
    <div className="line toolbar">
      <b className="row"><ChartColumn size={19}/>Periode laporan</b>
      <select className="field" value={days} aria-label="Periode" onChange={e => setDays(Number(e.target.value))}>
        <option value="1">Hari ini</option><option value="7">7 hari terakhir</option>
        <option value="14">14 hari terakhir</option><option value="30">30 hari terakhir</option>
      </select>
    </div>
    <Metrics entries={[
      ['Total pendapatan', money(revenue), Wallet], ['Transaksi lunas', sales.length, ReceiptText],
      ['Tunai', money(cash), Wallet], ['QRIS', money(revenue - cash), ReceiptText],
    ]}/>
    <div className="dash-grid">
      <div className="stack">
        <Chart key={days} {...results}/>
        <div className="panel stack">
          <div className="line"><h2>Rekap Harian</h2><a className="link" href="#admin/transaksi">Transaksi<ArrowRight size={15}/></a></div>
          {results.series.toReversed().map(p => <div key={p.day} className="line">
            <span>{new Date(p.day).toLocaleDateString('id-ID',{day:'numeric',month:'short'})} · {p.count} transaksi</span><b>{money(p.value)}</b>
          </div>)}
        </div>
      </div>
      <Ranking items={popular}/>
    </div>
  </>
}

const questions = ['Menu terlaris', 'Rekomendasi stok', 'Tren penjualan', 'Saran bisnis']
function analyze(data, prompt) {
  const { sales, revenue, popular } = report(data.orders)
  const prev = report(data.orders, 7, 7).revenue
  const best = popular[0]
  const used = usage(sales.flatMap(o => o.lines))
  const needs = data.stock.map(s => ({
    ...s, buy: Math.max(0, s.min + Math.ceil((used[s.id] || 0) * 3 / 7) - s.qty),
  })).filter(s => s.buy > 0)
  if (/stok|bahan|beli|persediaan/i.test(prompt))
    return needs.length ? 'Untuk 3 hari ke depan, tambahkan bahan berikut agar stok tidak kurang dari batas minimum. Estimasi ini memakai rata-rata penjualan 7 hari terakhir.\n\n' +
      needs.map(s => '• ' + s.name + ' — tambah ' + s.buy + ' ' + s.unit + ' (sisa ' + s.qty + ')').join('\n') :
      'Stok cukup untuk estimasi kebutuhan 3 hari ke depan berdasarkan transaksi lunas 7 hari terakhir.'
  if (/tren|pendapatan|penjualan|omzet|transaksi/i.test(prompt)) {
    const trend = prev ? (revenue === prev ? 'tetap' : (revenue > prev ? 'naik ' : 'turun ') +
      Math.abs(100 * (revenue - prev) / prev).toFixed(1) + '%') : 'belum bisa dibandingkan'
    return 'Pendapatan 7 hari terakhir ' + money(revenue) + ' dari ' + sales.length +
      ' transaksi lunas. Pendapatan ' + trend + ' dibandingkan 7 hari sebelumnya (' + money(prev) + ').'
  }

  if (!best) return 'Belum ada transaksi lunas selama 7 hari terakhir untuk dianalisis.'
  if (/menu|produk|laris|favorit|populer/i.test(prompt))
    return 'Menu paling laris dalam 7 hari terakhir berdasarkan jumlah terjual:\n\n' +
      popular.slice(0,3).map((item,i) => (i + 1) + '. ' + item.name + ' · ' + item.qty + ' porsi (' + money(item.value) + ')').join('\n')
  if (/saran|bisnis|strategi|promo|insight|analisis/i.test(prompt)) {
    const drink = popular.find(i => i.category === 'Minuman')
    return 'Rata-rata belanja pelanggan ' + money(Math.round(revenue / sales.length)) + ' per transaksi minggu ini. ' +
      (needs.length ? 'Prioritaskan pembelian ' + needs.slice(0,3).map(s => s.name).join(', ') + ' sebelum menjalankan promo. ' : '') +
      'Coba tawarkan ' + best.name + (drink && best.id !== drink.id ? ' bersama ' + drink.name : '') +
      ' sebagai promo makan siang. Bandingkan rata-rata belanja sebelum dan sesudah promo.'
  }
  return 'Saya bisa menganalisis menu terlaris, stok, tren penjualan, dan saran bisnis. Pilih salah satu topik di bawah.'
}

export function Assistant({ data }) {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  function ask(text) {
    setTopic(text.trim())
    setQuery('')
  }
  return <div className="panel stack assistant">
    <div className="line"><h2 className="row"><Sparkles color="var(--red)"/>Asisten GeprekWOW</h2></div>
    <p className="hint">Simulasi AI berbasis perhitungan lokal dan kata kunci. Data tidak dikirim ke Gemini.</p>
    <p>Ingin tahu menu paling laris atau bahan yang perlu dibeli? Pilih topik atau tulis pertanyaan tentang bisnis Anda.</p>
    {topic && <div className="stack" aria-live="polite">
      <strong className="question">{topic}</strong>
      <div className="answer">{analyze(data, topic)}</div>
    </div>}
    <div className="row flex-wrap">
      {questions.map(q => <button key={q} className="btn light" onClick={() => ask(q)}>{q}</button>)}
    </div>
    <form className="row" onSubmit={e => { e.preventDefault(); ask(query) }}>
      <input className="field" value={query} maxLength="200" onChange={e => setQuery(e.target.value)}
        aria-label="Pertanyaan" placeholder="Tanya tentang penjualan atau stok..."/>
      <button className="btn" disabled={!query.trim()} aria-label="Kirim"><Send size={18}/></button>
    </form>
  </div>
}
