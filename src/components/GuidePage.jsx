import { AI_ENABLED } from '../ai-public-config.js'
import Icon from './Icon.jsx'
export default function GuidePage() {
  return (
    <>
      <main id="guidePage" aria-labelledby="guideTitle" hidden>
        <section id="guideJourney" aria-label="Cara kerja aluri">
          <div id="gStage">
            <div className="gWorld">
              <svg
                className="gRibbons"
                aria-hidden="true"
                viewBox="0 0 1440 800"
                preserveAspectRatio="none"
                fill="none"
              >
                <defs>
                  <linearGradient id="threadInk">
                    <stop stopColor="#568dbe" />
                    <stop offset=".24" stopColor="#80b1d9" />
                    <stop offset=".48" stopColor="#9fcae9" stopOpacity=".4" />
                    <stop offset=".64" stopColor="#90bade" stopOpacity=".4" />
                    <stop offset=".88" stopColor="#dd8d7a" />
                    <stop offset="1" stopColor="#e77968" />
                  </linearGradient>
                </defs>
                <g stroke="url(#threadInk)" id="gStrands"></g>
                <path
                  id="threadRoute"
                  d="M-40 130 C235 80 115 460 445 490 S975 693 1110 385 S1290 90 1490 160"
                  stroke="url(#threadInk)"
                  strokeWidth="2"
                  strokeDasharray="4 7"
                />
                <g id="gBeads"></g>
              </svg>
              <div className="gHero">
                <h1 id="guideTitle" tabIndex="-1">
                  Setiap kode
                  <br />
                  punya cerita<span>.</span>
                </h1>
                <p>Telusuri cara Python membaca kode, menyimpan nilai, dan menampilkan hasilnya.</p>
                <div className="gActions">
                  <button className="solid" id="startTour">
                    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7z" />
                    </svg>
                    Ikuti tur editor
                  </button>
                  <button className="gTextBtn" id="readGuide">
                    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="5" y="1.5" width="14" height="21" rx="7" />
                      <path d="M12 6v4" />
                    </svg>
                    Gulir untuk mulai
                  </button>
                </div>
              </div>
              <div className="gLesson" id="gLesson">
                <div className="gCaptions" aria-live="polite">
                  <article>
                    <p className="gLabel">
                      01 <span>/ 04</span>
                    </p>
                    <h2>
                      Tulis kodemu<span>.</span>
                    </h2>
                    <p>
                      Pilih <b>Edit Kode</b> atau buka <b>Contoh</b>. Di sini kita mau menghitung
                      harga dua porsi makanan.
                    </p>
                  </article>
                  <article>
                    <p className="gLabel">
                      02 <span>/ 04</span>
                    </p>
                    <h2>
                      Mulai telusuri<span>.</span>
                    </h2>
                    <p>
                      Pilih <b>Visualisasikan Kode</b>. Ikuti sorotan merah. Python menyimpan{' '}
                      <b>3000</b> di <code>harga</code>, lalu <b>2</b> di <code>porsi</code>.
                    </p>
                  </article>
                  <article>
                    <p className="gLabel">
                      03 <span>/ 04</span>
                    </p>
                    <h2>
                      Ikuti nilainya<span>.</span>
                    </h2>
                    <p>
                      Tekan <b>Lanjut</b> untuk maju satu langkah. Python mengalikan{' '}
                      <code>harga</code> dan <code>porsi</code>. Sekarang <code>total</code>{' '}
                      bernilai <b>6000</b>.
                    </p>
                  </article>
                  <article>
                    <p className="gLabel">
                      04 <span>/ 04</span>
                    </p>
                    <h2>
                      Lihat hasilnya<span>.</span>
                    </h2>
                    <p>
                      Baru saat <code>print(total)</code> berjalan, angka <b>6000</b> muncul di
                      Output. Gulir ke atas untuk melihat langkah sebelumnya.
                    </p>
                  </article>
                </div>
                <div className="gSteps" role="group" aria-label="Pilih bagian panduan">
                  <button aria-label="1. Tulis kodemu"></button>
                  <button aria-label="2. Mulai telusuri"></button>
                  <button aria-label="3. Ikuti nilainya"></button>
                  <button aria-label="4. Lihat hasilnya"></button>
                  <button className="gTextBtn" id="toQuiz">
                    Coba latihan
                  </button>
                </div>
              </div>
              <div className="gScreen" id="gScreen">
                <div className="gFile">
                  <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
                    <g>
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
                  </svg>{' '}
                  belanja.py <span>Demo Python</span>
                </div>
                <div className="gSource" aria-label="Contoh perhitungan total belanja">
                  <div className="gHighlight" aria-hidden="true">
                    <Icon name="arrow-right" />
                  </div>
                  <div>
                    <i>1</i>
                    <span>harga = 3000</span>
                  </div>
                  <div>
                    <i>2</i>
                    <span>porsi = 2</span>
                  </div>
                  <div>
                    <i>3</i>
                    <span>total = harga * porsi</span>
                  </div>
                  <div>
                    <i>4</i>
                    <span>print(total)</span>
                  </div>
                </div>
                <div className="gConsole">
                  <div>
                    <span>Variabel</span>
                    <div className="gData">
                      <b>
                        harga <em>3000</em>
                      </b>
                      <b>
                        porsi <em>2</em>
                      </b>
                      <b>
                        total <em>6000</em>
                      </b>
                    </div>
                  </div>
                  <div>
                    <span>Output</span>
                    <strong id="gResult">6000</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="gPractice" id="gPractice" aria-labelledby="gQuestion">
          <div className="gTest">
            <div className="gQuizCode">
              <div className="gFile">
                <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
                  <g>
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
                </svg>{' '}
                latihan.py <span>Mode Prediksi</span>
              </div>
              <div className="gSource">
                <div>
                  <i>1</i>
                  <span>x = 5</span>
                </div>
                <div>
                  <i>2</i>
                  <span>y = x + 10</span>
                </div>
                <div>
                  <i>3</i>
                  <span>print(y)</span>
                </div>
              </div>
              <div className="gConsole">
                <div>
                  <span>Output</span>
                  <strong id="guessOutput">?</strong>
                </div>
              </div>
            </div>
            <div className="gQuizCopy">
              <p className="gLabel">Latihan singkat</p>
              <h2 id="gQuestion" tabIndex="-1">
                Apa outputnya<span>?</span>
              </h2>
              <p>
                Coba tebak nilai yang dicetak oleh <code>print(y)</code>.
              </p>
              <div className="gChoices tw:gap-3" role="group" aria-labelledby="gQuestion">
                <button>5</button>
                <button>10</button>
                <button>15</button>
                <button>20</button>
              </div>
              <p id="gFeedback" role="status"></p>
              <button className="gTextBtn" id="gRetry" hidden>
                <Icon name="rotate-ccw" />
                Coba lagi
              </button>
            </div>
          </div>
          <div className="gEnd">
            {AI_ENABLED && <p>Tanya aluri bersifat opsional: hanya pertanyaan dan konteks yang kamu setujui dikirim ke Cloudflare AI. Hindari data sensitif. Eksekusi dan hint lokal tetap berjalan di perangkatmu.</p>}
            <h2>
              Giliranmu menelusuri kode<span>.</span>
            </h2>
            <div className="gActions">
              <button className="solid" id="gEdit">
                <Icon name="code-xml" />
                Buka editor
              </button>
              <button id="gTourAgain" className="gTextBtn">
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7z" />
                </svg>
                Ikuti tur editor
              </button>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
