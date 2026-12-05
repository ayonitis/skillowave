import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import './campus-map.css'

const destinations = [
  { name: 'Library', minutes: 4, metres: 280, x: 185, y: 60, route: 'M38 100 H176 Q185 100 185 91 V60' },
  { name: 'Computer Lab', minutes: 6, metres: 420, x: 346, y: 60, route: 'M38 100 H337 Q346 100 346 91 V60' },
  { name: 'Student Center', minutes: 3, metres: 190, x: 260, y: 119, route: 'M38 100 H251 Q260 100 260 109 V119' },
] as const

const preference = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(preference)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function reduceMotion() {
  return window.matchMedia(preference).matches
}

function MovingMarker({ route }: { route: string }) {
  const motion = useRef<SVGAnimateMotionElement>(null)
  useLayoutEffect(() => { motion.current?.beginElement() }, [])
  return (
    <circle className="campus-traveler" r="5" cx="0" cy="0">
      <animateMotion ref={motion} path={route} begin="indefinite" dur="1s" fill="freeze" />
    </circle>
  )
}

export function CampusMap() {
  const [selected, setSelected] = useState(0)
  const reduced = useSyncExternalStore(subscribeToMotion, reduceMotion)
  const destination = destinations[selected]

  return (
    <figure className="prototype campus-preview">
      <svg className="campus-map" viewBox="0 0 404 149" role="img"
        aria-label={'Illustrative campus map. Route from West Entrance to ' + destination.name}>
        <rect width="404" height="149" className="campus-ground" />
        <path className="campus-lawn" d="M22 13 H107 Q112 13 112 18 V69 Q112 74 107 74 H22 Q17 74 17 69 V18 Q17 13 22 13 Z M211 18 H302 V68 H211 Z" />
        <path className="campus-path" d="M17 100 H386 M185 60 V100 M346 60 V100 M260 100 V132 M114 100 V124 H67 M296 100 V80 H272" />
        <g className="campus-building">
          <rect x="141" y="19" width="88" height="41" rx="5" />
          <rect x="303" y="19" width="86" height="41" rx="5" />
          <rect x="269" y="112" width="112" height="25" rx="4" />
          <rect x="69" y="114" width="57" height="23" rx="4" />
          <rect x="242" y="34" width="37" height="26" rx="4" />
        </g>
        <g className="campus-trees">
          <circle cx="33" cy="30" r="6" /><circle cx="56" cy="49" r="8" /><circle cx="85" cy="30" r="5" />
          <circle cx="86" cy="58" r="5" /><circle cx="220" cy="78" r="5" /><circle cx="236" cy="80" r="4" />
          <circle cx="386" cy="79" r="6" /><circle cx="150" cy="125" r="6" /><circle cx="166" cy="128" r="4" />
        </g>
        <g className="campus-label">
          <text x="185" y="41">Library</text>
          <text x="346" y="41">Computer Lab</text>
          <text x="325" y="128">Student Center</text>
          <text className="campus-start-label" x="25" y="85">West Entrance</text>
        </g>
        <g key={destination.name}>
          <path className="campus-route" d={destination.route} pathLength="1" />
          {!reduced && <MovingMarker key={destination.route} route={destination.route} />}
        </g>
        <circle className="campus-origin" cx="38" cy="100" r="5" />
        {destinations.map(({ name, x, y }, index) => (
          <circle key={name} className="campus-destination" data-selected={selected === index} cx={x} cy={y} r={selected === index ? 6 : 4} />
        ))}
      </svg>
      <div className="campus-controls" role="group" aria-label="Campus destinations">
        {destinations.map(({ name }, index) => (
          <button key={name} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>{name}</button>
        ))}
      </div>
      <figcaption className="campus-caption" role="status">
        <strong>{destination.name}</strong><span>{destination.minutes} minutes · {destination.metres} metres</span><span>Illustrative walk</span>
      </figcaption>
    </figure>
  )
}
