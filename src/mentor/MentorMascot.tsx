import './mascot.css'

export type MascotState = 'idle' | 'attention' | 'typing' | 'thinking' | 'responding' | 'success'

export function MentorMascot({ state, compact = false }: { state: MascotState; compact?: boolean }) {
  return (
    <svg
      className={compact ? 'mentor-mascot mentor-mascot-compact' : 'mentor-mascot'}
      data-state={state}
      viewBox="0 0 128 104"
      width={compact ? 50 : 120}
      height={compact ? 41 : 98}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse className="mentor-mascot-shadow" cx="64" cy="94" rx="34" ry="4" />
      <g className="mentor-mascot-body">
        <path className="mentor-mascot-fin" d="M35 31 27 14a5 5 0 0 1 6-6l22 9 8 10Z" />
        <path className="mentor-mascot-fin-mark" d="m34 14 14 6" />
        <path className="mentor-mascot-case" d="M21 52c2-17 13-27 30-29l23-2c19-2 33 8 34 26l1 12c1 17-11 29-29 30l-28 1c-19 0-32-10-32-27Z" />
        <path className="mentor-mascot-face" d="M31 52c1-12 10-20 22-21l22-2c14-1 24 6 25 20l1 9c0 12-9 20-22 21l-25 1c-14 0-24-7-24-20Z" />
        <path className="mentor-mascot-rim" d="M39 43a25 25 0 0 1 13-5l23-2" />
        <circle className="mentor-mascot-pin" cx="93" cy="72" r="3" />

        <g className="mentor-mascot-gaze">
          <rect className="mentor-mascot-eye" x="48" y="48" width="8" height="12" rx="4" />
          <rect className="mentor-mascot-eye" x="74" y="47" width="8" height="12" rx="4" />
        </g>
        <path className="mentor-mascot-happy-eyes" d="M47 55q5-7 10 0m16-1q5-7 10 0" />
        <path className="mentor-mascot-smile" d="M61 65q4 4 8 0" />
        <path className="mentor-mascot-thinking-mouth" d="M62 66h5" />

        <g className="mentor-mascot-dots">
          <circle cx="104" cy="15" r="2.6" />
          <circle cx="113" cy="12" r="2.6" />
          <circle cx="122" cy="15" r="2.6" />
        </g>
      </g>
    </svg>
  )
}
