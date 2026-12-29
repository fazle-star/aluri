import { AI_ENABLED } from '../ai-public-config.js'
import Icon from './Icon.jsx'

const cardStyle = { background: 'var(--panel)', borderColor: 'var(--line)' }
const mutedStyle = { color: 'var(--muted)' }
const routeStyle = { color: 'var(--done)', background: 'var(--shade)' }

function jumpToFeatures() {
  const heading = document.getElementById('featureGuideTitle')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  heading?.focus({ preventScroll: true })
  document.getElementById('featureGuide')?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' })
}

function GuideCard({ icon, title, route, wide = false, children }) {
  return (
    <article
      className={'tw:rounded-2xl tw:border tw:border-solid tw:p-5 tw:sm:p-7 tw:min-w-0' + (wide ? ' tw:md:col-span-2' : '')}
      style={cardStyle}
    >
      <div className="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:mb-4">
        <span className="tw:inline-flex tw:items-center tw:gap-2 tw:rounded-md tw:px-3 tw:py-2 tw:text-sm tw:font-semibold" style={routeStyle}>
          <Icon name={icon} /> {route}
        </span>
      </div>
      <h3 style={{ fontSize: '1.22rem', fontWeight: 750, letterSpacing: '-.035em', marginBottom: 12 }}>{title}</h3>
      <div className="tw:grid tw:gap-3 tw:text-[0.95rem] tw:leading-relaxed" style={mutedStyle}>{children}</div>
    </article>
  )
}

function FeatureGuide() {
  return (
    <section id="featureGuide" className="tw:max-w-[1140px] tw:mx-auto tw:mt-24 tw:md:mt-36"
      aria-labelledby="featureGuideTitle" style={{ scrollMarginTop: 'calc(var(--navH, 78px) + 24px)' }}>
      <p className="gLabel">PANDUAN FITUR</p>
      <h2 id="featureGuideTitle" tabIndex={-1}
        style={{ fontSize: 'clamp(2.25rem, 4vw, 3.8rem)', fontWeight: 770, letterSpacing: '-.05em', lineHeight: 1.1 }}>
        Pahami prosesnya<span>.</span>
      </h2>
      <p className="tw:max-w-[680px] tw:leading-relaxed" style={{ ...mutedStyle, margin: '16px 0 32px' }}>
        Sudah bisa maju dan mundur satu langkah? Sekarang gunakan fitur berikut untuk mencari asal nilai, bertanya, menguji pemahaman, dan kembali ke kode yang pernah kamu pelajari.
      </p>
      <div className="tw:grid tw:grid-cols-1 tw:md:grid-cols-2 tw:gap-4 tw:md:gap-5">
        <GuideCard icon="code-xml" title="Pseudocode" route="Editor → Pseudocode">
          <p>Pilih tab <b>Pseudocode</b> setelah kode divisualisasikan. Perintah Python ditampilkan sebagai langkah logika, misalnya <code>total = harga * jumlah</code> menjadi <code>Tetapkan total ← harga * jumlah</code>.</p>
          <p>Tekan Lanjut atau Kembali; sorotan mengikuti nomor baris asli, sementara variabel dan output tetap sama. Beralih ke <b>Python</b> untuk membaca syntax, lalu Edit Kode untuk mengubahnya.</p>
          <p>Pseudocode dibuat dari struktur Python di browser, bukan AI. Sintaks yang belum didukung tetap ditampilkan sebagai Python.</p>
        </GuideCard>
        <GuideCard icon="git-branch" title="Asal nilai" route="Penjelasan eksekusi → Asal nilai">
          <p>Buka <b>Contoh → Variabel dan operasi</b>. Maju ke baris <code>total = total - 2000</code>, lalu pilih Asal nilai.</p>
          <div className="tw:rounded-xl tw:p-4 tw:grid tw:gap-2" style={{ background: 'var(--shade)', color: 'var(--ink)' }}>
            <code className="tw:text-center tw:text-base">36000 − 2000 = 34000</code>
            <span><b>36000</b> berasal dari nilai total sebelumnya.</span>
            <span><b>2000</b> adalah angka yang ditulis langsung di kode (literal).</span>
          </div>
          <p>Ketuk label baris atau langkah asal untuk menelusuri nilai sebelumnya. Gunakan <b>Kembali ke baris</b> untuk kembali. Petunjuk mengikuti kode dan langkah aktif, termasuk kode buatanmu.</p>
        </GuideCard>
        <GuideCard icon="circle-help" title="Masih bingung?" route="Penjelasan eksekusi → Masih bingung?">
          <p>Pilih pertanyaan yang tersedia atau ketik pertanyaan seperti <b>“Kenapa nilai ini berubah?”</b> di kolom Tanya tentang kode, lalu tekan panah.</p>
          <p>Dalam mode <b>Langkah aktif</b>, aluri mencari penjelasan lokal yang cocok dengan langkah saat ini. Jawaban lokal tidak membutuhkan AI dan tidak mengirim kode ke server.</p>
          <p>Kalau penjelasan lokal belum cocok, kamu bisa melanjutkan ke opsi AI untuk mendapat penjelasan tambahan.</p>
        </GuideCard>
        {AI_ENABLED && (
          <GuideCard icon="route" title="Tanya Aluri AI" route="Masih bingung? → Tanya AI" wide>
            <div className="tw:grid tw:grid-cols-1 tw:md:grid-cols-2 tw:gap-4">
              <div className="tw:rounded-xl tw:p-4" style={{ background: 'var(--shade)' }}>
                <b style={{ color: 'var(--ink)' }}>Langkah aktif</b>
                <p style={{ marginTop: 8 }}>Untuk memahami perubahan nilai, operasi, atau perilaku baris yang sedang ditelusuri.</p>
                <code className="tw:block" style={{ marginTop: 8 }}>Kenapa total menjadi 34000?</code>
              </div>
              <div className="tw:rounded-xl tw:p-4" style={{ background: 'var(--shade)' }}>
                <b style={{ color: 'var(--ink)' }}>Seluruh kode (AI)</b>
                <p style={{ marginTop: 8 }}>Untuk menanyakan bagian lain dari kode, meskipun barisnya belum dijalankan.</p>
                <code className="tw:block" style={{ marginTop: 8 }}>Angka 2000 dapat dari mana?</code>
              </div>
            </div>
            <ol className="tw:grid tw:gap-2" style={{ margin: '8px 0', paddingLeft: 22 }}>
              <li>Pilih cakupan, ketik pertanyaan, lalu tekan panah.</li>
              <li>Pilih <b>Jelaskan dengan AI</b> atau <b>Tanya seluruh kode dengan AI</b>.</li>
              <li>Tinjau data yang akan dikirim, selesaikan verifikasi keamanan jika diminta, lalu pilih <b>Kirim konteks &amp; tanya AI</b>.</li>
            </ol>
            <div className="tw:grid tw:grid-cols-2 tw:gap-2 tw:rounded-xl tw:p-3" style={{ background: 'var(--shade)' }} aria-label="Ilustrasi tata letak desktop, bukan tangkapan layar">
              <div className="tw:rounded-lg tw:border tw:border-solid tw:p-3 tw:min-w-0" style={cardStyle}>
                <b className="tw:block tw:text-sm" style={{ color: 'var(--ink)' }}>Masih bingung?</b>
                <span className="tw:text-sm">2000 dari mana?</span>
              </div>
              <div className="tw:rounded-lg tw:border tw:border-solid tw:p-3 tw:min-w-0" style={cardStyle}>
                <b className="tw:block tw:text-sm" style={{ color: 'var(--ink)' }}>Jawaban Aluri AI</b>
                <span className="tw:text-sm">2000 adalah literal.</span>
              </div>
            </div>
            <p>Di desktop, jawaban muncul di panel kanan dengan scroll terpisah. Tutup panel jawaban dengan <b>X</b> agar panel pertanyaan kembali ke tengah. <b>Lihat jawaban AI</b> membuka riwayat dalam dialog yang sama tanpa bertanya ulang; <b>Hapus</b> membersihkannya. Di layar sempit, jawaban tampil di bawah pertanyaan.</p>
            <p className="tw:rounded-lg tw:border-l-4 tw:border-solid tw:p-3" style={{ borderColor: 'var(--done)', background: 'var(--shade)' }}>
              <b>Privasi dan batas AI:</b> AI bersifat opsional, kuota publik terbatas, dan jawaban bisa keliru. Hanya pertanyaan serta konteks yang disetujui dikirim ke Cloudflare Workers AI. Jangan masukkan data pribadi, kata sandi, atau rahasia. Gunakan petunjuk lokal jika kuota habis.
            </p>
          </GuideCard>
        )}
        <GuideCard icon="lightbulb" title="Mode Prediksi" route="Mode Prediksi / Pengaturan">
          <p>Aktifkan Mode Prediksi lalu jalankan langkah berikutnya. Saat akan mencetak output, aluri berhenti untuk meminta tebakanmu.</p>
          <p>Masukkan jawaban dan pilih <b>Cek jawaban</b>. Jika salah, petunjuk pertama muncul setelah <b>5 detik sejak jawaban salah dikirim</b>. Pilih Petunjuk berikutnya jika masih bingung.</p>
          <p>Jika tepat, pilih Lihat output untuk lanjut. Kamu juga bisa Lewati atau mematikan mode.</p>
        </GuideCard>
        <GuideCard icon="history" title="Riwayat kode" route="Menu Riwayat">
          <p>Buka Riwayat untuk memilih kembali kode yang sudah dijalankan. Hingga 18 kode unik terbaru disimpan di profil browser ini, bukan disinkronkan ke akun atau perangkat lain.</p>
          <p>Matikan <b>Simpan riwayat</b> agar kode baru tidak disimpan. Gunakan <b>Hapus riwayat</b> untuk membersihkan riwayat lama tanpa menghapus kode yang sedang dibuka.</p>
        </GuideCard>
        <GuideCard icon="git-compare-arrows" title="Bandingkan Kode" route="Pengaturan → Bandingkan Kode">
          <p>Isi Kode A dan Kode B, pilih Bandingkan, lalu maju atau mundur di nomor langkah yang sama. Perhatikan perbedaan alur, nilai variabel, dan output kedua program.</p>
          <p>Cocok untuk mencari tahu mengapa kode revisi menghasilkan output yang berbeda.</p>
        </GuideCard>
        <GuideCard icon="layers" title="Debug dan ruang lingkup" route="Penjelasan eksekusi → Variabel / Output">
          <p>Pilih <b>Contoh → Telusuri error</b> untuk belajar membaca langkah yang gagal. Mundur satu langkah dan lihat nilai variabel sebelumnya. Kolom Scope menunjukkan ruang lingkup nama, sementara Call Stack menunjukkan fungsi yang sedang berjalan.</p>
          <p>Kode sendiri berjalan di browser lewat Pyodide, dengan batas 18.000 karakter, 600 langkah, dan 40 panggilan bertingkat.</p>
        </GuideCard>
        <GuideCard icon="settings" title="Atur tampilan dan kontrol" route="Pengaturan / Menu">
          <p>Ubah ukuran teks kode atau pilih mode gelap/terang. Gunakan kontrol timeline untuk putar, jeda, kembali, lanjut, atau memilih kecepatan.</p>
          <p>Di desktop, <code>←</code> / <code>→</code> berpindah langkah, <code>Spasi</code> putar atau jeda, dan <code>Ctrl + Enter</code> menjalankan kode saat mengedit.</p>
        </GuideCard>
        <GuideCard icon="circle-help" title="Dukung aluri" route="Dukung / Pengaturan → Dukung aluri">
          <p>Jika aluri membantumu belajar, kamu bisa memberi dukungan sukarela melalui QRIS. Buka panel Dukung aluri dan pindai QR atau simpan gambarnya lewat tombol yang tersedia. Pastikan nama penerima cocok sebelum membayar.</p>
          <p>Tidak ada kewajiban berdonasi. Semua fitur inti tetap gratis.</p>
        </GuideCard>
      </div>
    </section>
  )
}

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
                <button type="button" className="gTextBtn tw:mt-2" onClick={jumpToFeatures}>
                  <Icon name="book-open" /> Jelajahi fitur
                </button>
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
          <FeatureGuide />
          <div className="gEnd">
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
