import Icon from './Icon.jsx'
export default function Dialogs() {
  return (
    <>
      <div id="menuShade" aria-hidden="true" hidden></div>
      <dialog id="modal" aria-labelledby="dialogTitle">
        <div className="dialogTitle">
          <h2 id="dialogTitle"></h2>
          <button className="icon" id="close" aria-label="Tutup">
            <Icon name="x" />
          </button>
        </div>
        <div id="content"></div>
      </dialog>
      <div id="notice" role="status"></div>
    </>
  )
}
