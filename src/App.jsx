import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { seed } from './demo'
import Customer from './Customer'
import Admin from './Admin'
import './App.css'

const storageKey = 'geprekwow.demo.v1'
const readPage = () => location.hash.slice(1) || 'menu'

function readData() {
  const saved = localStorage.getItem(storageKey)
  return saved ? JSON.parse(saved) : seed()
}

export default function App() {
  const [page, setPage] = useState(readPage)
  const [data, setData] = useState(readData)
  const [toast, setToast] = useState(null)
  useEffect(() => {
    function navigate() {
      setPage(readPage())
      window.scrollTo(0, 0)
    }
    function sync(event) {
      if (event.key === storageKey) setData(readData())
    }
    if (!localStorage.getItem(storageKey)) localStorage.setItem(storageKey, JSON.stringify(data))
    window.addEventListener('hashchange', navigate)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('storage', sync)
    }
  }, [data])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  function update(next, message) {
    try {
      const latest = localStorage.getItem(storageKey)
      if (latest && latest !== JSON.stringify(data)) {
        setData(JSON.parse(latest))
        throw new Error('Data berubah di tab lain. Periksa kembali pesanan.')
      }
      const result = typeof next === 'function' ? next(data) : { ...data, ...next }
      localStorage.setItem(storageKey, JSON.stringify(result))
      setData(result)
      if (message) setToast({ message })
      return result
    } catch (error) {
      setToast({
        message: error.name === 'QuotaExceededError' ? 'Penyimpanan browser penuh.' : error.message,
        error: true,
        target: document.querySelector('dialog[open]'),
      })
      return false
    }
  }

  const props = { data, update, page }
  return <>
    {page.startsWith('admin') ? <Admin {...props}/> : <Customer key={page} {...props}/>}
    {toast && createPortal(<div className={'notice row ' + (toast.error ? 'error' : '')} role="status">
      {toast.error ? <CircleAlert/> : <CircleCheck/>}{toast.message}
      <button onClick={() => setToast(null)} aria-label="Tutup pemberitahuan"><X size={17}/></button>
    </div>, toast.target || document.body)}
  </>
}
