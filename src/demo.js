export const categories = ['Ayam Geprek', 'Paket Hemat', 'Pendamping', 'Minuman']
export const stages = ['Baru', 'Diproses', 'Siap', 'Selesai']
export const money = value => 'Rp' + value.toLocaleString('id-ID')
export const dateTime = time => new Date(time).toLocaleString('id-ID', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
})
export const spicy = item => categories.slice(0, 2).includes(item.category)
export const total = lines => lines.reduce((sum, line) => sum + line.qty * line.price, 0)
export const count = lines => lines.reduce((sum, line) => sum + line.qty, 0)
export const active = order => stages.slice(0, 3).includes(order.status)
export const paid = order => Boolean(order.paidAt)
export const picture = image => '/' + image + '.webp'

const chicken = { ayam: 1, nasi: 1, cabai: 15 }
export const catalog = [
  ['original', 'Geprek Original', 0, 15000, 'Ayam krispi, sambal khas WOW, nasi hangat, dan lalapan.', chicken, 'Terlaris'],
  ['bawang', 'Geprek Sambal Bawang', 0, 17000, 'Ayam geprek dengan sambal bawang gurih, nasi, dan lalapan.', { ...chicken, bawang: 10 }],
  ['matah', 'Geprek Sambal Matah', 0, 18000, 'Nasi dan ayam krispi dengan sambal matah segar khas Bali.', { ...chicken, matah: 1 }, 'Favorit'],
  ['mozzarella', 'Geprek Mozzarella', 0, 20000, 'Ayam geprek, nasi, dan lelehan keju mozzarella panggang.', { ...chicken, keju: 35 }],
  ['hemat', 'Paket Geprek Hemat', 1, 18000, 'Geprek Original lengkap dengan nasi, lalapan, dan es teh manis.', { ...chicken, teh: 1 }, 'Hemat'],
  ['lengkap', 'Paket WOW Komplit', 1, 24000, 'Geprek Original, nasi, telur ceplok, lalapan, dan es jeruk.', { ...chicken, telur: 1, jeruk: 1 }],
  ['kentang', 'Kentang Goreng', 2, 10000, 'Kentang goreng renyah dengan saus tomat.', { kentang: 120 }],
  ['tahu', 'Tahu & Tempe Goreng', 2, 6000, 'Tahu dan tempe goreng hangat dengan cabai rawit.', { tahu: 1 }],
  ['telur', 'Telur Ceplok', 2, 5000, 'Telur mata sapi dengan pinggiran renyah.', { telur: 1 }],
  ['teh', 'Es Teh Manis', 3, 5000, 'Teh melati manis dengan es batu yang menyegarkan.', { teh: 1 }],
  ['jeruk', 'Es Jeruk', 3, 7000, 'Perasan jeruk segar dengan es batu.', { jeruk: 1 }],
  ['cokelat', 'Es Cokelat', 3, 10000, 'Susu cokelat dingin dengan taburan serutan cokelat.', { cokelat: 1 }],
].map(([id, name, type, price, description, recipe, badge]) => ({
  id, name, category: categories[type], price, description, recipe, image: id, badge, enabled: true,
}))

const ingredients = [
  ['ayam', 'Ayam fillet', 'potong', 48, 15],
  ['nasi', 'Nasi putih', 'porsi', 50, 20],
  ['cabai', 'Cabai rawit', 'gram', 420, 500],
  ['bawang', 'Bawang putih', 'gram', 350, 100],
  ['matah', 'Bumbu matah', 'porsi', 15, 5],
  ['keju', 'Keju mozzarella', 'gram', 175, 200],
  ['teh', 'Teh manis', 'porsi', 35, 10],
  ['telur', 'Telur ayam', 'butir', 24, 10],
  ['jeruk', 'Jeruk peras', 'porsi', 18, 5],
  ['kentang', 'Kentang', 'gram', 2400, 500],
  ['tahu', 'Tahu dan tempe', 'porsi', 16, 5],
  ['cokelat', 'Susu cokelat', 'porsi', 12, 5],
].map(([id, name, unit, qty, min]) => ({ id, name, unit, qty, min }))

export function startOfDay(offset = 0, now = Date.now()) {
  const date = new Date(now)
  date.setDate(date.getDate() + offset)
  return date.setHours(0, 0, 0, 0)
}

// The example inventory is the balance after these historical orders.
export function seed(now = Date.now()) {
  const orders = []
  const names = ['Bagas', 'Rani', 'Adi', 'Nadia', 'Fira', 'Tio', 'Eka', 'Andre']
  for (let d = 13; d >= 0; d--) {
    const n = [8, 6, 10, 9, 5, 7, 6, 5, 4, 9, 5, 7, 4, 6][d]
    const start = startOfDay(-d, now)
    const span = Math.min(12 * 3600000, (now - start) * 0.7)
    for (let i = 0; i < n; i++) {
      const index = orders.length
      const created = Math.round(start + Math.min(10 * 3600000, (now - start) * 0.3) + span * i / n)
      const items = [catalog[[0, 1, 4, 0, 3, 2, 5, 0, 1][(i + d) % 9]]]
      if (i % 2 === 0) items.push(catalog[6 + (i + d) % 6])
      const lines = items.map(item => ({ ...item, qty: i % 3 ? 1 : 2, level: spicy(item) ? 2 : null, note: '' }))
      const status = d === 0 && i > n - 4 ? stages[n - i - 1] : 'Selesai'
      orders.unshift({
        id: 'GW-' + (1001 + index), name: names[index % names.length], lines, status, created,
        method: index % 2 ? 'Tunai' : 'QRIS', paidAt: status === 'Baru' ? null : created,
        type: index % 3 ? 'Makan di tempat' : 'Bungkus', table: index % 3 ? String(index % 9 + 1) : '',
      })
    }
  }
  return { menu: catalog, stock: ingredients, orders, cart: [], favorites: [] }
}

export function usage(lines) {
  const amounts = {}
  for (const line of lines) {
    for (const [id, amount] of Object.entries(line.recipe)) {
      amounts[id] = (amounts[id] || 0) + amount * line.qty
    }
  }
  return amounts
}

export function available(item, stock) {
  if (!item.enabled) return 0
  return Math.min(...Object.entries(item.recipe).map(([id, qty]) =>
    Math.floor((stock.find(s => s.id === id)?.qty ?? 0) / qty)))
}

export function cartError(lines, stock) {
  if (!lines.length) return 'Keranjang masih kosong.'
  if (lines.some(line => !line.enabled)) return 'Hapus menu yang tidak tersedia sebelum melanjutkan.'
  if (lines.some(line => !Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99))
    return 'Jumlah per item harus antara 1 dan 99.'
  const needed = usage(lines)
  const missing = stock.find(s => needed[s.id] > s.qty)
  if (missing) return 'Stok ' + missing.name.toLowerCase() + ' tidak cukup. Kurangi jumlah pesanan.'
  return ''
}

export function cartLines(data) {
  return data.cart.map(entry => ({ ...data.menu.find(item => item.id === entry.id), ...entry }))
}

function adjustStock(stock, lines, sign) {
  const amounts = usage(lines)
  return stock.map(s => ({ ...s, qty: s.qty + sign * (amounts[s.id] || 0) }))
}

export function placeOrder(data, customer, now = Date.now()) {
  const lines = cartLines(data)
  const error = cartError(lines, data.stock)
  if (error) throw new Error(error)
  if (!customer.name.trim() || (customer.type === 'Makan di tempat' && !customer.table.trim()))
    throw new Error('Lengkapi nama dan nomor meja.')
  const order = {
    ...customer, name: customer.name.trim(), id: 'GW-' + (1001 + data.orders.length), lines,
    status: stages[0], created: now, paidAt: customer.method === 'QRIS' ? now : null, mine: true,
  }
  return { ...data, cart: [], orders: [order, ...data.orders], stock: adjustStock(data.stock, lines, -1) }
}

export function changeOrder(data, id, action, now = Date.now()) {
  const order = data.orders.find(o => o.id === id)
  if (!order || !active(order)) throw new Error('Pesanan sudah ditutup.')
  let stock = data.stock
  const updated = { ...order }
  if (action === 'cancel') {
    updated.status = 'Dibatalkan'
    updated.paidAt = null
    stock = adjustStock(stock, order.lines, 1)
  } else if (action === 'pay') {
    if (!paid(order)) updated.paidAt = now
  } else if (action === 'next') {
    updated.status = stages[stages.indexOf(order.status) + 1]
    if (updated.status === 'Selesai' && !paid(order)) throw new Error('Konfirmasi pembayaran terlebih dahulu.')
  } else throw new Error('Aksi tidak dikenal.')
  return { ...data, stock, orders: data.orders.map(o => o.id === id ? updated : o) }
}

export function report(orders, days = 7, offset = 0, now = Date.now()) {
  const series = Array.from({ length: days }, (_, i) => ({
    day: startOfDay(i + 1 - days - offset, now), value: 0, count: 0,
  }))
  const sales = orders.filter(o => paid(o) && o.paidAt >= series[0].day && o.paidAt < startOfDay(1 - offset, now))
  const products = new Map()
  for (const order of sales) {
    const point = series.find(p => p.day === startOfDay(0, order.paidAt))
    point.value += total(order.lines)
    point.count++
    for (const item of order.lines) {
      const stats = products.get(item.id) || { ...item, qty: 0, value: 0 }
      stats.qty += item.qty
      stats.value += item.qty * item.price
      products.set(item.id, stats)
    }
  }
  return {
    series, sales, revenue: series.reduce((sum, p) => sum + p.value, 0),
    popular: [...products.values()].sort((a, b) => b.qty - a.qty),
  }
}
