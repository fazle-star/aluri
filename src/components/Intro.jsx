import Brand from './Brand.jsx'
import Icon from './Icon.jsx'
export default function Intro() {
  return (
    <>
      <dialog id="intro" aria-labelledby="introTitle" aria-describedby="introTag">
        <div className="intro-scene">
          <div className="sky" aria-hidden="true">
            <svg
              className="routes"
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0">
                  <stop stopColor="var(--done)" stopOpacity=".35" />
                  <stop offset=".48" stopColor="var(--done)" stopOpacity=".035" />
                  <stop offset=".68" stopColor="var(--done)" stopOpacity=".14" />
                  <stop offset="1" stopColor="var(--done)" stopOpacity=".28" />
                </linearGradient>
                <linearGradient id="trackInk">
                  <stop stopColor="var(--done)" stopOpacity=".56" />
                  <stop offset=".4" stopColor="var(--done)" stopOpacity=".1" />
                  <stop offset=".61" stopColor="var(--done)" stopOpacity=".12" />
                  <stop offset="1" stopColor="var(--done)" stopOpacity=".67" />
                </linearGradient>
              </defs>
              <g stroke="url(#wave)" strokeWidth=".9">
                <path d="M-40 655 C168 682 132 205 478 251 C749 263 939 801 1215 593 C1333 504 1369 241 1480 228" />
                <path d="M-40 660 C168 670 132 221 478 267 C749 278 939 801 1215 584 C1333 494 1369 237 1480 224" />
                <path d="M-40 666 C168 658 132 237 478 282 C749 293 939 800 1215 575 C1333 484 1369 232 1480 220" />
                <path d="M-40 671 C168 646 132 252 478 298 C749 308 939 800 1215 566 C1333 474 1369 228 1480 216" />
                <path d="M-40 676 C168 633 132 268 478 314 C749 323 939 799 1215 557 C1333 464 1369 224 1480 212" />
                <path d="M-40 682 C168 621 132 284 478 330 C749 338 939 799 1215 548 C1333 454 1369 219 1480 207" />
                <path d="M-40 687 C168 609 132 300 478 345 C749 353 939 798 1215 539 C1333 444 1369 215 1480 203" />
                <path d="M-40 693 C168 597 132 315 478 361 C749 367 939 798 1215 530 C1333 435 1369 210 1480 199" />
                <path d="M-40 698 C168 585 132 331 478 377 C749 382 939 797 1215 521 C1333 425 1369 206 1480 195" />
                <path d="M-40 703 C168 573 132 347 478 392 C749 397 939 797 1215 512 C1333 415 1369 202 1480 191" />
                <path d="M-40 709 C168 561 132 363 478 408 C749 412 939 796 1215 503 C1333 405 1369 197 1480 187" />
                <path d="M-40 714 C168 548 132 379 478 424 C749 427 939 796 1215 494 C1333 395 1369 193 1480 183" />
                <path d="M-40 719 C168 536 132 394 478 439 C749 442 939 795 1215 485 C1333 385 1369 189 1480 179" />
                <path d="M-40 725 C168 524 132 410 478 455 C749 457 939 795 1215 476 C1333 375 1369 184 1480 175" />
                <path d="M-40 730 C168 512 132 426 478 471 C749 472 939 794 1215 468 C1333 365 1369 180 1480 170" />
                <path d="M-40 736 C168 500 132 442 478 487 C749 487 939 794 1215 459 C1333 355 1369 175 1480 166" />
                <path d="M-40 741 C168 488 132 457 478 502 C749 502 939 793 1215 450 C1333 345 1369 171 1480 162" />
                <path d="M-40 746 C168 475 132 473 478 518 C749 517 939 793 1215 441 C1333 335 1369 167 1480 158" />
                <path d="M-40 752 C168 463 132 489 478 534 C749 532 939 792 1215 432 C1333 325 1369 162 1480 154" />
                <path d="M-40 757 C168 451 132 505 478 549 C749 547 939 792 1215 423 C1333 315 1369 158 1480 150" />
                <path d="M-40 762 C168 439 132 521 478 565 C749 562 939 791 1215 414 C1333 305 1369 154 1480 146" />
                <path d="M-40 768 C168 427 132 536 478 581 C749 576 939 791 1215 405 C1333 296 1369 149 1480 142" />
                <path d="M-40 773 C168 415 132 552 478 596 C749 591 939 790 1215 396 C1333 286 1369 145 1480 138" />
                <path d="M-40 779 C168 403 132 568 478 612 C749 606 939 790 1215 387 C1333 276 1369 140 1480 133" />
                <path d="M-40 784 C168 390 132 584 478 628 C749 621 939 789 1215 378 C1333 266 1369 136 1480 129" />
                <path d="M-40 789 C168 378 132 599 478 644 C749 636 939 789 1215 369 C1333 256 1369 132 1480 125" />
                <path d="M-40 795 C168 366 132 615 478 659 C749 651 939 788 1215 360 C1333 246 1369 127 1480 121" />
                <path d="M-40 800 C168 354 132 631 478 675 C749 666 939 788 1215 351 C1333 236 1369 123 1480 117" />
              </g>
              <g stroke="url(#trackInk)" strokeLinecap="round">
                <path
                  className="journeyLine"
                  d="M-40 712 C128 584 186 329 388 298 S765 804 1112 629 S1276 268 1490 143"
                  strokeWidth="1.65"
                  pathLength="100"
                />
                <path
                  d="M-80 284 Q134 277 264 164 T658 -50 M749 950 C835 790 1089 850 1218 751 S1394 681 1520 689"
                  strokeWidth="1.2"
                  strokeDasharray="4 7"
                />
              </g>
            </svg>
            <div id="mapNodes"></div>
          </div>
          <div className="code-cloud" aria-hidden="true"></div>
          <div className="intro-top">
            <button
              id="themeIntro"
              className="roundBtn"
              title="Mode gelap"
              aria-label="Mode gelap"
            ></button>
            <button id="skip">
              {/* Lewati <Icon name="chevrons-right" /> */}
            </button>
          </div>
          <div className="opening">
            <h2 id="introTitle" tabIndex="-1" autoFocus>
              <Brand />
            </h2>
            <p id="introTag">Ikuti alur kode Python, pahami setiap langkah.</p>
            <button id="start" type="button">
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9.4" />
                <path d="m16.3 7.7-2.6 6-6 2.6 2.6-6z" fill="currentColor" strokeWidth="1" />
              </svg>
              Explore
            </button>
          </div>
          <button id="repeatIntro">
            <Icon name="rotate-ccw" />
            Ulangi animasi
          </button>
        </div>
      </dialog>
    </>
  )
}
