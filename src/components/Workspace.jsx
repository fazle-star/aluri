import Icon from './Icon.jsx'
export default function Workspace() {
  return (
    <>
      <main className="wrap" id="workspace">
        <div id="headline">
          <h1>
            Ikuti alur kode<span>.</span>
          </h1>
          <p>Pahami proses di balik output.</p>
        </div>
        <div className="board">
          <section className="editor" id="codePanel" aria-label="Kode Python">
            <div className="fileBar">
              <div className="filename">
                <div className="codeViews" role="group" aria-label="Tampilan kode">
                  <button
                    type="button"
                    id="pythonView"
                    aria-pressed="true"
                    title="Tampilkan kode Python"
                  >
                    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
                      <g id="half">
                        <path
                          fill="#5ca8df"
                          d="M16 1C9 1 8 2.7 8 6v3h8v1H5c-3.4 0-5 2.2-5 6.5S2 23 5 23h2v-3a5 5 0 0 1 5-5h8c2.3 0 4-1.5 4-4V6c0-3.7-2-5-8-5"
                        />
                        <circle cx="12" cy="5" r="1.4" fill="#142328" />
                      </g>
                      <g transform="rotate(180 16 16)">
                        <path
                          fill="#ffda56"
                          d="M16 1C9 1 8 2.7 8 6v3h8v1H5c-3.4 0-5 2.2-5 6.5S2 23 5 23h2v-3a5 5 0 0 1 5-5h8c2.3 0 4-1.5 4-4V6c0-3.7-2-5-8-5"
                        />
                        <circle cx="12" cy="5" r="1.4" fill="#142328" />
                      </g>
                    </svg>
                    <span>Python</span>
                  </button>
                  <button
                    type="button"
                    id="pseudoView"
                    aria-pressed="false"
                    title="Tampilkan pseudocode"
                  >
                    Pseudocode
                  </button>
                </div>
                <span id="demo">Demo</span>
              </div>
              <div className="tools">
                <button id="edit">
                  <Icon name="pencil" />
                  Edit Kode
                </button>
                <span className="divider"></span>
                <button className="icon" id="copy" title="Salin kode" aria-label="Salin kode">
                  <Icon name="copy" />
                </button>
                <button
                  className="icon"
                  id="expand"
                  title="Perbesar editor"
                  aria-label="Perbesar editor"
                >
                  <Icon name="maximize-2" />
                </button>
              </div>
            </div>
            <div className="pane">
              <div id="viewer">
                <div id="lines" role="region" aria-label="Baris kode"></div>
              </div>
              <div id="writing" hidden>
                <div id="numbers"></div>
                <div id="textRegion">
                  <pre id="paint" aria-hidden="true"></pre>
                  <textarea
                    rows="10"
                    id="code"
                    wrap="off"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoComplete="off"
                    autoCorrect="off"
                    aria-label="Edit kode Python"
                    placeholder="Tulis kode Python di sini…"
                    maxLength="18000"
                  ></textarea>
                </div>
              </div>
            </div>
            <div className="editActions" hidden>
              <button id="clear">
                <Icon name="trash-2" />
                Bersihkan
              </button>
              <button className="solid" id="run">
                <Icon name="play" />
                Visualisasikan Kode
              </button>
            </div>
          </section>
          <section className="inspector" id="inspector" aria-label="Penjelasan eksekusi">
            <div className="meta">
              <div>
                <Icon name="route" /> <strong id="stepNo"></strong>
                <span id="total"></span>
              </div>
              <span id="atLine"></span>
            </div>
            <div id="explain" aria-live="polite" aria-atomic="true">
              <div id="event"></div>
              <p id="reason"></p>
              <pre id="traceError" hidden></pre>
            </div>
            <div id="stepHelp"></div>
            <div id="vars">
              <table>
                <thead>
                  <tr>
                    <th>Variabel</th>
                    <th>Nilai</th>
                    <th>Scope</th>
                  </tr>
                </thead>
                <tbody id="values"></tbody>
              </table>
            </div>
            <div className="lower">
              <div className="mini">
                <h3>
                  <Icon name="terminal" />
                  Output
                </h3>
                <pre id="output"></pre>
              </div>
              <div className="mini">
                <h3>
                  <Icon name="layers" />
                  Call Stack
                </h3>
                <div id="stack"></div>
              </div>
            </div>
          </section>
          <section className="inspector editHelp" hidden>
            <h2>Siapkan kodemu.</h2>
            <p>
              Tulis Python di editor, lalu pilih <b>Visualisasikan Kode</b> untuk mengikuti alurnya.
            </p>
            <h3>
              <Icon name="book-open" />
              Coba contoh lain
            </h3>
            <div id="shortcuts"></div>
            <button id="browse" className="link">
              Lihat semua contoh
            </button>
            <p className="muted">
              Python dijalankan di browser ini. Gunakan Ctrl + Enter atau ⌘ + Enter untuk mulai.
            </p>
          </section>
        </div>
        <section className="timeline" id="timeline" aria-label="Kontrol eksekusi">
          <button id="back" className="outline">
            <Icon name="arrow-left" />
            Kembali
          </button>
          <div className="transport">
            <button
              className="icon"
              id="reset"
              title="Ulang dari awal"
              aria-label="Ulang dari awal"
            >
              <Icon name="rotate-ccw" />
            </button>
            <button id="play" aria-label="Putar"></button>
          </div>
          <div id="track">
            <button id="predictionCue" hidden></button>
            <div id="ticks" aria-hidden="true"></div>
            <span id="predictionPin" aria-hidden="true" hidden>
              ?
            </span>
            <input
              type="range"
              min="0"
              max="10"
              defaultValue="4"
              aria-label="Posisi langkah"
              id="scrub"
            />
          </div>
          <div className="rate">
            <select defaultValue="1" id="speed" aria-label="Kecepatan putar">
              <option value="0.5">0.5×</option>
              <option value="1">1×</option>
              <option value="1.5">1.5×</option>
              <option value="2">2×</option>
            </select>
            <Icon name="chevron-down" />
          </div>
          <button id="next" className="solid">
            Lanjut
            <Icon name="arrow-right" />
          </button>
        </section>
      </main>
    </>
  )
}
