import { homePath, guidePath } from '../routes.js'
import Brand from './Brand.jsx'
import Icon from './Icon.jsx'
export default function Navbar() {
  return (
    <>
      <header>
        <div className="top wrap">
          <div className="identity">
            <button
              className="logo"
              id="logo"
              title="Putar ulang intro aluri"
              aria-label="aluri, putar ulang intro"
            >
              <Brand />
            </button>
            <span className="divider"></span>
            <button id="language">
              Python visualizer
              <Icon name="chevron-down" />
            </button>
          </div>
          <nav id="nav">
            <a href={homePath} id="editorTab" className="selected">
              <Icon name="code-xml" />
              Editor
            </a>
            <button
              id="examples"
              aria-expanded="false"
              aria-controls="modal"
              aria-haspopup="dialog"
            >
              <Icon name="book-open" />
              Contoh
            </button>
            <button id="history" aria-expanded="false" aria-controls="modal" aria-haspopup="dialog">
              <Icon name="history" />
              Riwayat
            </button>
            <a href={guidePath} id="guideTab">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5" />
                <path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7z" />
              </svg>
              Panduan
            </a>
          </nav>
          <div className="right">
            <button id="predict" aria-pressed="false">
              <Icon name="lightbulb" />
              Mode Prediksi<span className="switch"></span>
            </button>
            <span className="divider"></span>
            <button
              id="support"
              title="Dukung aluri"
              aria-label="Dukung aluri"
              aria-haspopup="dialog"
            >
              <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
                <path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2" />
              </svg>
              <span>Dukung</span>
            </button>
            <button className="icon" id="settings" title="Pengaturan" aria-label="Pengaturan">
              <Icon name="settings" />
            </button>
            <button className="icon" id="mobileMenu" title="Menu" aria-label="Menu">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <div id="pagePaper" aria-hidden="true"></div>
    </>
  )
}
