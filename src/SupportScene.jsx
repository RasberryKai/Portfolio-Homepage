import React, { useEffect, useRef, useState } from 'react'
import './SupportScene.css'
function Bug() {
  return <g className="dj-bug">
    <path d="M-11-9L-6-5M11-9L6-5M-13 1H13M-11 11L-6 6M11 11L6 6" />
    <ellipse rx="7" ry="10" />
  </g>
}

function Ticket() {
  return <>
    <path className="dj-paper" d="M-36-22H36V-7A7 7 0 0 0 36 7V22H-36V7A7 7 0 0 0-36-7Z" />
    <g transform="translate(-16)">
      <Bug />
    </g>
    <path className="dj-lines" d="M4-7H24M4 6H18" />
  </>
}

function Reply() {
  return <>
    <path className="dj-bubble" d="M-24-20H24Q30-20 30-14V10Q30 16 24 16H-6L-17 27V16H-24Q-30 16-30 10V-14Q-30-20-24-20Z" />
    <path className="dj-tick" d="M-10-2L-3 5L11-9" />
  </>
}

// Keep the pile deterministic so each replay has the same silhouette and pacing.
const tilts = [-9, 6, -3, 11, -13, 4, 8, -6, 13, -10, 2]
const rows = [[8,318,38], [7,298,38], [6,278,38], [5,259,40], [9,428,36]]
const tickets = rows.flatMap(([count, y, spacing], row) =>
  Array.from({ length: count }, (_, i) => {
    const col = (i * 5 + 3) % count
    return [
      520 + (col - (count - 1) / 2) * spacing + (row * 7 + col * 5) % 9 - 4,
      y + col * 7 % 8 - 4,
      tilts[(row * 3 + col) % tilts.length]
    ]
  })
)
const replies = [[158,196], [203,118], [262,158], [318,104], [330,204]]
const dropTime = i => Math.round(3700 * Math.pow(i / tickets.length, .62))

function TicketMotion() {
  return <>
    {tickets.map(([x, y, angle], i) =>
      <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
        <g className="dj-ticket" style={{'--at': dropTime(i)+'ms', '--i': i, '--back': -angle+'deg'}}>
          <Ticket/>
        </g>
      </g>
    )}
    {tickets.map((_, i) =>
      <g key={i} transform={`translate(${230 + i * 17 % 44 - 22} 262) rotate(${tilts[i % tilts.length]})`}>
        <g className="dj-ask" style={{'--at': i * 85 + 'ms'}}><Ticket/></g>
      </g>
    )}
    {tickets.slice(replies.length).map((_, i) =>
      <g key={i} transform="translate(230 250)">
        <g className="dj-sent" style={{
          '--at': 330 + i * 85 + 'ms',
          '--x': (i % 2 ? 1 : -1) * (46 + i * 23 % 58) + 'px'
        }}><Reply/></g>
      </g>
    )}
    {replies.map(([x, y], i) =>
      <g key={i} transform={`translate(${x} ${y})`}>
        <g className="dj-stay" style={{'--at': 2900 + i * 110 + 'ms', '--x': 230-x+'px', '--y': 260-y+'px'}}>
          <Reply/>
        </g>
      </g>
    )}
  </>
}

// What the bot is plugged into. One cable leaves the bot, runs along the top and drops into each device.
const cable = x => `M310 292H354Q370 292 370 276V42Q370 26 386 26H${x - 12}Q${x} 26 ${x} 38V54`
const services = [
  ['Door James', 434, <>
    <rect className="dj-doorway" x="-15" y="-21" width="30" height="46"/>
    <g className="dj-door"><rect x="-15" y="-21" width="30" height="46"/><circle cx="8" cy="3" r="2.6"/></g>
  </>],
  ['Settings', 536, <>
    <path d="M-26-15H26M-26 2H26M-26 19H26"/>
    {[[-15, -10, 24], [2, 12, -22], [19, -4, 16]].map(([y, x, slide]) =>
      <circle key={y} className="dj-knob" cx={x} cy={y} r="6.5" style={{'--slide': slide + 'px'}}/>)}
  </>],
  ['Outages', 632, <>
    <path d="M-28 6H-14L-7-14L4 20L11 6H28"/>
    <path className="dj-beat" pathLength="100" d="M-28 6H-14L-7-14L4 20L11 6H28"/>
  </>]
]

function Services() {
  return <g className="dj-services">
    {services.map(([name, x]) => <path key={name} className="dj-cable" pathLength="100" d={cable(x)}/>)}
    {services.map(([name, x, face], i) => <g key={name} style={{'--turn': i*330 + 'ms'}}>
      <path className="dj-pulse" pathLength="100" d={cable(x)}/>
      <g transform={`translate(${x} 90)`}>
        <g className="dj-device" style={{'--at': 330 + i*110 + 'ms'}}>
          <rect className="dj-case" x="-39" y="-35" width="78" height="70" rx="9"/>
          {face}
          <text y="58">{name}</text>
        </g>
      </g>
    </g>)}
  </g>
}

// The one ticket the bot passes on, with everything it found out clipped behind it.
function Handover() {
  return <g transform="translate(416 316)">
    <g className="dj-handover">
      <g transform="translate(6 -18) rotate(7)">
        <path className="dj-context" d="M-25-33H25V33H-25Z"/>
        <path className="dj-found" d="M-15-22H15M-15-12H8"/>
      </g>
      <g transform="rotate(-6)">
        <path className="dj-paper" d="M-36-22H36V-7A7 7 0 0 0 36 7V22H-36V7A7 7 0 0 0-36-7Z"/>
        <path className="dj-ask-mark" d="M-23-6Q-22-13-15-13Q-7-13-7-6Q-7-1-15 3M-15 11V11.1"/>
        <path className="dj-lines" d="M4-7H24M4 6H18"/>
      </g>
    </g>
  </g>
}

const cues = [
  ['rain', 600], ['clear', 5700], ['ai', 6200], ['note', 7000],
  ['plug', 7900], ['again', 8900], ['hand', 12200], ['done', 13000]
]

function SupportScene() {
  const scene = useRef(null)
  const [step, setStep] = useState(0)
  const [mode, setMode] = useState('idle')
  const finished = mode === 'reduced' || mode === 'done'

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setMode('reduced')
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        setMode('idle')
        setStep(0)
      } else if (entry.intersectionRatio >= .75) {
        setMode(current => current === 'idle' ? 'playing' : current)
      }
    }, { threshold: [0, .75] })
    observer.observe(scene.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (mode !== 'playing') return
    const timers = cues.map(([, delay], i) => setTimeout(() => {
      setStep(i + 1)
      if (i + 1 === cues.length) setMode('done')
    }, delay))
    return () => timers.forEach(clearTimeout)
  }, [mode])

  const classes = ['dj-scene', ...cues.slice(0, finished ? cues.length : step).map(([name]) => 'to-' + name)].join(' ')
  return <figure ref={scene} className={classes} data-still={mode === 'reduced' || undefined}>
    {mode === 'done' &&
      <button type="button" className="dj-replay" onClick={() => {
        setStep(0)
        setMode('playing')
      }}>Replay</button>}
    <p className="dj-when" aria-hidden="true"><span>Before</span><span>After</span></p>
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Before: tickets about the same bug pile up until the support agent is buried. After: the agent gives the AI a note about the known issue, and is connected to the Door James app, its settings and the outage tool. The AI looks things up there while it answers the new tickets, and hands one ticket to the agent with everything it found.">
      <path className="dj-floor" d="M-400 450H1200" />
      <g className="dj-agent">
        <path className="dj-body" d="M436 345Q438 286 490 280H550Q602 286 604 345Z" />
        <path className="dj-neck" d="M506 262V284Q520 296 534 284V262Z" />
        <g className="dj-head">
          <circle className="dj-skin" cx="520" cy="232" r="42" />
          <path className="dj-hair" d="M477 232Q472 184 520 184Q568 184 563 232Q556 214 540 208Q512 216 492 208Q482 216 477 232Z" />
          <g className="dj-eyes">
            <circle cx="505" cy="233" r="4.6" />
            <circle cx="535" cy="233" r="4.6" />
          </g>
          <path className="dj-mouth dj-flat" d="M510 254Q520 249 530 254" />
          <path className="dj-mouth dj-smile" d="M507 250Q520 262 533 250" />
          <path className="dj-band" d="M474 230C468 160 572 160 566 230" />
          <rect className="dj-ear" x="464" y="220" width="16" height="30" rx="7" />
          <rect className="dj-ear" x="560" y="220" width="16" height="30" rx="7" />
          <path className="dj-mic" d="M472 250Q474 268 496 267" />
        </g>
      </g>
      <path className="dj-arm" d="M462 322Q410 338 344 372" />
      <path className="dj-desk" d="M380 340H660V358H644V450H630V358H410V450H396V358H380Z" />
      <g className="dj-mug">
        <path d="M634 318Q650 318 648 326Q646 332 634 331" />
        <path d="M606 312H634V340H606Z" />
      </g>
      <TicketMotion/>
      <Services/>
      <Handover/>
      <g className="dj-ai">
        <path className="dj-case" d="M180 350H280V450H180Z" />
        <g className="dj-face">
          <rect className="dj-case" x="150" y="246" width="160" height="112" rx="18" />
          <rect className="dj-screen" x="163" y="259" width="134" height="86" rx="9" />
          <circle cx="207" cy="293" r="7" />
          <circle cx="253" cy="293" r="7" />
          <path d="M213 315Q230 329 247 315" />
        </g>
      </g>
      <g transform="translate(230 402)">
        <g className="dj-note">
          <rect x="-103" y="-27" width="206" height="54" rx="5" />
          <g transform="translate(-77)">
            <Bug />
          </g>
          <text x="-54" y="9">Known issue</text>
        </g>
      </g>
    </svg>
  </figure>
}

export default SupportScene
