import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import './styles/index.css'
import App from './App.jsx'
import { mountAluri } from './controller.jsx'

// The animation controller measures the real layout once React has mounted it.
const root = createRoot(document.getElementById('root'))
flushSync(() => root.render(<App />))
mountAluri()
