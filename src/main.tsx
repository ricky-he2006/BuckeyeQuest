import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'))
  } else {
    void navigator.serviceWorker.getRegistrations().then(registrations =>
      Promise.all(registrations.map(registration => registration.unregister())),
    )
    void caches.keys().then(keys =>
      Promise.all(keys.filter(key => key.startsWith('buckeyequest-')).map(key => caches.delete(key))),
    )
  }
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
