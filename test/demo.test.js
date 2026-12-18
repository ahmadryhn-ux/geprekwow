import test from 'node:test'
import assert from 'node:assert/strict'
import { available, cartError, cartLines, changeOrder, count, placeOrder, report, seed, startOfDay, total } from '../src/demo.js'

const now = new Date(2026, 5, 1, 12).getTime()
const customer = { name:'Ayu', method:'Tunai', type:'Makan di tempat', table:'3' }
const basket = () => ({
  ...seed(now),
  cart: [
    { id:'original', level:1, qty:2, note:'Pisah' },
    { id:'hemat', level:3, qty:1, note:'' },
  ],
})
const revenue = data => report(data.orders, 1, 0, now).revenue

test('total, jumlah, dan batas stok bersama', () => {
  const data = basket()
  const lines = cartLines(data)
  assert.equal(total(lines), 48000)
  assert.equal(count(lines), 3)
  assert.equal(available(lines[0], data.stock), 28)
  data.cart[0].qty = 28
  assert.throws(() => placeOrder(data, customer, now), /cabai/)
  assert.equal(data.stock[0].qty, 48)
})

test('tolak keranjang kosong, kuantitas tidak valid, dan nama kosong', () => {
  const data = basket()
  for (const qty of [0, -1, 1.5, 100]) {
    data.cart[0].qty = qty
    assert.match(cartError(cartLines(data), data.stock), /Jumlah/)
  }
  assert.throws(() => placeOrder(seed(now), customer, now), /kosong/)
  assert.throws(() => placeOrder(basket(), { ...customer, name:'  ' }, now), /Lengkapi/)
})

test('checkout, pemotongan stok, pembayaran kasir, dan penyelesaian', () => {
  const before = basket()
  let data = placeOrder(before, customer, now)
  const { id } = data.orders[0]
  assert.equal(data.cart.length, 0)
  assert.equal(data.stock.find(s => s.id === 'cabai').qty, 375)
  assert.equal(data.stock.find(s => s.id === 'teh').qty, 34)
  assert.equal(revenue(data), revenue(before))
  data = changeOrder(data, id, 'next')
  data = changeOrder(data, id, 'next')
  assert.throws(() => changeOrder(data, id, 'next'), /pembayaran/)
  data = changeOrder(data, id, 'pay', now)
  data = changeOrder(data, id, 'next')
  assert.equal(data.orders[0].status, 'Selesai')
  assert.equal(revenue(data), revenue(before) + 48000)
  assert.throws(() => changeOrder(data, id, 'cancel'), /ditutup/)
})

test('QRIS langsung lunas, pembatalan mengembalikan stok satu kali meski menu dihapus', () => {
  const before = basket()
  const data = placeOrder(before, { ...customer, method:'QRIS' }, now)
  const { id } = data.orders[0]
  assert.equal(revenue(data), revenue(before) + 48000)
  const canceled = changeOrder({ ...data, menu:[] }, id, 'cancel')
  assert.equal(revenue(canceled), revenue(before))
  assert.deepEqual(canceled.stock, before.stock)
  assert.throws(() => changeOrder(canceled, id, 'cancel'), /ditutup/)
})

test('pendapatan mengikuti hari pelunasan dan periode laporan', () => {
  const data = placeOrder(basket(), customer, now)
  const nextDay = startOfDay(1, now)
  const result = changeOrder(data, data.orders[0].id, 'pay', nextDay)
  assert.equal(revenue(result), revenue(data))
  assert.equal(report(result.orders, 1, 0, nextDay).revenue, 48000)
  const week = report(result.orders, 7, 0, nextDay)
  assert.equal(week.revenue, week.popular.reduce((sum, item) => sum + item.value, 0))
})
