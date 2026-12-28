import { useSyncExternalStore } from 'react'
import Icon from './Icon.jsx'

function MenuRow({ id, name, title, subtitle, onClick }) {
  return (
    <button type="button" className="item tw:w-full" id={id} onClick={onClick}>
      <Icon name={name} />
      <span className="tw:min-w-0 tw:break-words">
        {title}
        <small>{subtitle}</small>
      </span>
      <Icon name="chevron-right" />
    </button>
  )
}

export function Examples({ examples, select }) {
  return examples.map(([name, desc, icon], i) => (
    <MenuRow
      key={name}
      id={'eg' + i}
      name={icon}
      title={name}
      subtitle={desc}
      onClick={() => select(i)}
    />
  ))
}

export function History({ store, select, clear, browse }) {
  const { items, enabled, temporary, preferenceLost } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
  )
  return (
    <>
      <div className="tw:flex tw:flex-col tw:gap-2 tw:pb-1">
        <div className="tw:flex tw:items-center tw:justify-between tw:gap-3">
          <span className="tw:font-semibold">Simpan riwayat</span>
          <button
            type="button"
            role="switch"
            aria-label="Simpan riwayat"
            aria-checked={enabled}
            className="historyToggle"
            onClick={() => store.setEnabled(!enabled)}
          >
            <span />
          </button>
        </div>
        <span className="muted tw:text-sm tw:leading-relaxed" aria-live="polite">
          {enabled
            ? 'Sampai 18 kode terakhir disimpan di profil browser ini. Siapa pun yang memakai profil ini bisa membacanya.'
            : 'Kode baru tidak disimpan. Riwayat sebelumnya tetap ada sampai kamu menghapusnya.'}
        </span>
        {(temporary || preferenceLost) && (
          <span role="status" className="muted tw:text-sm">
            Penyimpanan terbatas. Sebagian perubahan hanya berlaku sampai halaman dimuat ulang.
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <>
          <div className="tw:flex tw:flex-col tw:items-center tw:gap-2 tw:py-5">
            <Icon name="history" />
            <strong>Belum ada riwayat</strong>
          </div>
          <button id="try" className="solid" onClick={browse}>
            Coba Contoh
          </button>
        </>
      ) : (
        <>
          {items.map(({ source, label, time }, i) => (
            <MenuRow
              key={time + '-' + i}
              id={'rec' + i}
              name="file-code"
              title={label}
              subtitle={new Date(time).toLocaleString('id-ID')}
              onClick={() => select(source)}
            />
          ))}
          <button id="delete" className="outline" onClick={clear}>
            Hapus riwayat
          </button>
        </>
      )}
    </>
  )
}
