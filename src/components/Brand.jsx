export default function Brand() {
  return (
    <>
      <svg className="aluri-mark" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <rect width="120" height="120" rx="28" fill="var(--mark-bg)" />
        <path
          className="trace-line"
          pathLength="100"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="6.5"
          d="M20 88 C34 34, 48 24, 60 28 C72 32, 80 84, 100 62"
        />
        <circle className="node n1" cx="20" cy="88" r="7.5" fill="var(--done)" />
        <circle className="node n2" cx="42.8" cy="33.8" r="7.5" fill="var(--done)" />
        <circle
          className="node n4"
          cx="100"
          cy="62"
          r="7"
          fill="var(--mark-bg)"
          stroke="currentColor"
          strokeWidth="4.5"
        />
        <circle
          className="node ripple"
          cx="76.3"
          cy="53.4"
          r="9.5"
          stroke="var(--signal)"
          strokeWidth="2.5"
          opacity="0"
        />
        <circle
          className="node halo"
          cx="76.3"
          cy="53.4"
          r="14"
          fill="var(--signal)"
          opacity=".2"
        />
        <circle
          className="node n3"
          cx="76.3"
          cy="53.4"
          r="9.5"
          fill="var(--signal)"
          stroke="var(--mark-bg)"
          strokeWidth="2.5"
        />
      </svg>
      <span>aluri</span>
    </>
  )
}
