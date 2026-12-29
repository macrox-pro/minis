import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app'
import { BASE_URL, resolveExternalRedirect } from './router'
import './styles.css'

const redirect = resolveExternalRedirect(window.location.pathname, BASE_URL)
if (redirect) {
  window.location.replace(redirect)
} else {
  const container = document.getElementById('root')
  if (!container) throw new Error('Missing #root element')
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
