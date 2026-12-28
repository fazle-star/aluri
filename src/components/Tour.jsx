import Icon from './Icon.jsx'
export default function Tour() {
  return (
    <>
      <dialog id="tour" aria-labelledby="tName" aria-describedby="tDesc">
        <div id="tSpot" aria-hidden="true"></div>
        <div id="tCard">
          <div className="tHead">
            <span id="tCount"></span>
            <button id="tSkip">Lewati tur</button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h2 id="tName"></h2>
            <p id="tDesc"></p>
          </div>
          <div id="tChoices" role="group" aria-label="Tebak nilai angka" hidden>
            <button>5</button>
            <button>15</button>
          </div>
          <div id="tTry" hidden>
            <button id="tTryStep">
              <Icon name="play" />
              Coba Lanjut
            </button>
          </div>
          <p id="tNote" role="status" hidden></p>
          <div className="tFoot">
            <button id="tPrev">Kembali</button>
            <div id="tDots" aria-hidden="true"></div>
            <button id="tNext" className="solid">
              Lanjut
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
