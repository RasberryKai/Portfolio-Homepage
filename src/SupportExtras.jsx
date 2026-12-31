import React, { useEffect, useRef, useState } from 'react'
import './SupportExtras.css'

/* Two drawings for "What else the AI could do": <Handover/> and <Report/>.
   Same characters, tickets and colours as the support animation. Everything in them is an example. */

// Plays the cues once the drawing is in view and resets when it has left the screen.
function useCues(cues, wait = 0) {
  const scene = useRef(null)
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setStep(cues.length)
      return
    }
    let timers = []
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const sideBySide = window.matchMedia?.('(min-width: 880px)').matches
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        timers.forEach(clearTimeout)
        timers = []
        setStep(0)
      } else if (entry.intersectionRatio >= .75 && !timers.length) {
        timers = reduced
          ? [setTimeout(() => setStep(cues.length), 0)]
          : cues.map(([, at], i) => setTimeout(() => setStep(i + 1), at + (sideBySide ? wait : 0)))
      }
    }, { threshold: [0, .75] })
    observer.observe(scene.current)
    return () => {
      timers.forEach(clearTimeout)
      observer.disconnect()
    }
  }, [])
  return [scene, cues.slice(0, step).map(([name]) => ' to-' + name).join('')]
}

const Head = () => <g className="dx-head">
  <circle className="dx-skin" cx="520" cy="232" r="42"/>
  <path className="dx-hair" d="M477 232Q472 184 520 184Q568 184 563 232Q556 214 540 208Q512 216 492 208Q482 216 477 232Z"/>
  <g className="dx-eyes"><circle cx="505" cy="233" r="4.6"/><circle cx="535" cy="233" r="4.6"/></g>
  <path className="dx-line dx-flat" d="M510 252H530"/>
  <path className="dx-line dx-smile" d="M507 250Q520 262 533 250"/>
  <path className="dx-line dx-band" d="M474 230C468 160 572 160 566 230"/>
  <rect className="dx-ear" x="464" y="220" width="16" height="30" rx="7"/><rect className="dx-ear" x="560" y="220" width="16" height="30" rx="7"/>
  <path className="dx-line" d="M472 250Q474 268 496 267"/>
</g>

const Bot = () => <g className="dx-bot">
  <rect className="dx-paper" x="-80" y="-56" width="160" height="112" rx="18"/>
  <rect className="dx-screen" x="-67" y="-43" width="134" height="86" rx="9"/>
  <g className="dx-look"><circle cx="-23" cy="-9" r="7"/><circle cx="23" cy="-9" r="7"/><path d="M-17 13Q0 27 17 13"/></g>
</g>

const Customer = () => <g>
  <circle className="dx-skin" r="19"/>
  <path className="dx-curls" d="M-19 1Q-24-22-4-22Q8-29 16-17Q24-10 19 2Q12-6 8-10Q-4-3-13-8Q-16-4-19 1Z"/>
  <circle className="dx-dot" cx="-6" cy="2" r="2.3"/><circle className="dx-dot" cx="7" cy="2" r="2.3"/>
  <path className="dx-line dx-sad" d="M-5 11.5Q.5 7.5 6 11.5"/><path className="dx-line dx-glad" d="M-6 8.5Q.5 14.5 7 8.5"/>
</g>

const icons = {
  browser: <><rect x="-13" y="-10" width="26" height="20" rx="3"/><path d="M-13-4H13"/></>,
  settings: <><path d="M-12-6H12M-12 6H12"/><circle className="dx-knob" cx="-4" cy="-6" r="3.7"/><circle className="dx-knob" cx="5" cy="6" r="3.7"/></>,
  outage: <path d="M-14 3H-7L-3-9L3 10L7 3H14"/>,
  bug: <><path d="M-11-9L-6-5M11-9L6-5M-13 1H13M-11 11L-6 6M11 11L6 6"/><ellipse className="dx-dot" rx="7" ry="10"/></>,
  booking: <><rect x="-11" y="-9" width="22" height="20" rx="2.5"/><path d="M-11-2H11M-5-13V-7M5-13V-7"/></>,
  access: <><path d="M-8 11V-11H8V11M-12 11H12"/><circle className="dx-dot" cx="3.5" cy="1" r="1.8"/></>
}
const Icon = ({name}) => <g className="dx-icon">{icons[name]}</g>

const Ticket = ({children}) => <>
  <path className="dx-ticket" d="M-36-22H36V-7A7 7 0 0 0 36 7V22H-36V7A7 7 0 0 0-36-7Z"/>
  <g transform="translate(-16)">{children}</g>
  <path className="dx-line dx-writing" d="M4-7H24M4 6H18"/>
</>

const checks = [['browser', 'Web browser'], ['settings', 'Settings allow it'], ['outage', 'No outage'], ['bug', 'Not a known issue']]

export function Handover() {
  const [scene, state] = useCues([['board', 400], ['checks', 1200], ['reply', 3300], ['glad', 4100]])
  return <figure ref={scene} className={'dx-scene dx-handover' + state}>
    <svg viewBox="0 0 640 420" role="img" aria-label="An example handover. The support agent receives a board with the customer’s message, I can’t book a meeting room, and what the AI collected: web browser, settings allow it, no outage, not a known issue. The agent answers in the same conversation: I’ll take it from here.">
      <g transform="translate(-152 -76.5) scale(1.3)">
        <path className="dx-body" d="M436 345Q438 286 490 280H550Q602 286 604 345Z"/>
        <path className="dx-skin" d="M506 262V284Q520 296 534 284V262Z"/>
        <Head/>
      </g>
      <path className="dx-paper" d="M-10 372H650V390H-10Z"/>
      <g className="dx-board">
        <rect className="dx-paper" x="26" y="34" width="356" height="338" rx="10"/>
        <g transform="translate(330 38) rotate(7)"><Ticket><path className="dx-line dx-query" d="M-7-6Q-6-13 1-13Q9-13 9-6Q9-1 1 3M1 11V11.1"/></Ticket></g>
        <rect className="dx-clip" x="158" y="20" width="92" height="27" rx="7"/>
        <g transform="translate(62 101)"><Customer/></g>
        <path className="dx-said" d="M104 70H282Q292 70 292 80V120Q292 130 282 130H94V80Q94 70 104 70Z"/>
        <text x="108" y="95">I can’t book</text><text x="108" y="119">a meeting room.</text>
        <g transform="translate(62 176) scale(.27)" className="dx-mini"><Bot/></g>
        {checks.map(([icon, text], i) => <g key={icon} transform={`translate(110 ${168 + i*32})`}>
          <g className="dx-check" style={{'--at': i*380 + 'ms'}}>
            <Icon name={icon}/><text x="25" y="7">{text}</text>
            {i > 0 && <path className="dx-line dx-tick" d="M233 1L240 8L252-7"/>}
          </g>
        </g>)}
        <g className="dx-reply">
          <path className="dx-answer" d="M132 298H382Q392 298 392 308V322L418 316Q410 334 392 338V338Q392 348 382 348H132Q122 348 122 338V308Q122 298 132 298Z"/>
          <text x="257" y="330">I’ll take it from here.</text>
        </g>
      </g>
    </svg>
  </figure>
}

const themes = [['booking', 'Booking fails'], ['settings', 'Settings unclear'], ['access', 'No room access']]
// Where each ticket lies before it is sorted, theme by theme.
const loose = [[84, 188, -16], [222, 254, 12], [150, 362, -7], [272, 296, -5], [246, 186, 9], [80, 298, 14], [268, 360, -13], [150, 250, -10], [164, 194, 5], [76, 368, 10], [196, 312, -11], [84, 242, 7]]
const fan = [[-5, 9, -9], [5, 4, 7], [-2, -1, -4], [1, -6, 2]]

// Example numbers, not results. The counters run up to these while the tickets go down the track.
const answered = 170, passed = 80
const toAgent = [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0] // where each ticket in the drawing goes
const gap = 270, firstLands = 1000, lastLands = 1100 + (toAgent.length - 1)*gap

export function Report() {
  const [scene, state] = useCues([['sort', 900], ['flow', 2700], ['rest', 2700 + lastLands + 300]], 3300)
  const [share, setShare] = useState(0)
  const running = state.includes('to-flow'), finished = state.includes('to-rest')
  useEffect(() => {
    if (!running || finished) {
      setShare(finished ? 1 : 0)
      return
    }
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setShare(Math.min(1, Math.max(0, (now - start - firstLands)/(lastLands - firstLands))))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [running, finished])
  return <figure ref={scene} className={'dx-scene dx-report' + state}>
    <svg viewBox="0 0 640 420" role="img" aria-label={`An example report, held up by the AI. The left page groups tickets by what keeps coming up: booking fails, settings unclear, no room access. The right page shows how the AI is doing: as example numbers, it answered ${answered} tickets and passed ${passed} to an agent.`}>
      <g className="dx-peek" transform="translate(320 66) scale(.88)"><Bot/></g>
      <path className="dx-paper" d="M28 112H612V408H28Z"/>
      <path className="dx-paper" d="M20 104H312Q320 104 320 112Q320 104 328 104H620V400H328Q320 400 320 408Q320 400 312 400H20Z"/>
      <path className="dx-line" d="M320 112V406"/>
      <rect className="dx-paper" x="206" y="92" width="38" height="25" rx="11"/><rect className="dx-paper" x="396" y="92" width="38" height="25" rx="11"/>

      <text className="dx-title" x="40" y="146">What keeps coming up</text>
      <path className="dx-rule" d="M40 238H300M40 312H300"/>
      {themes.map(([icon, name], row) => <g key={icon}>
        <text className="dx-theme" x="132" y={208 + row*74} style={{'--at': 700 + row*200 + 'ms'}}>{name}</text>
        {fan.map(([dx, dy, turn], i) => {
          const [x, y, tilt] = loose[row*4 + i], to = [80 + dx, 200 + row*74 + dy]
          return <g key={i} className="dx-sorted" style={{'--x': to[0] + 'px', '--y': to[1] + 'px', '--r': turn + 'deg', '--fx': x + 'px', '--fy': y + 'px', '--fr': tilt + 'deg', '--at': (i*3 + row)*60 + 'ms'}}>
            <g transform="scale(.82)"><Ticket><Icon name={icon}/></Ticket></g>
          </g>
        })}
      </g>)}

      <text className="dx-title" x="342" y="146">How the AI is doing</text>
      <path className="dx-line" d="M470 192V214M396 240V224Q396 214 406 214H534Q544 214 544 224V240"/>
      {toAgent.map((side, i) => <g key={i} transform="translate(470 180)">
        <g className="dx-moving" style={{'--at': i*gap + 'ms', '--side': (side ? 74 : -74) + 'px'}}><g transform="scale(.36)"><Ticket/></g></g>
      </g>)}
      <g transform="translate(470 176) scale(.82)"><Ticket><Icon name="booking"/></Ticket></g>
      <g transform="translate(396 262) scale(.46)" className="dx-mini"><Bot/></g>
      <g transform="translate(544 263) scale(.6) translate(-520 -226)" className="dx-mini"><Head/></g>
      <text className="dx-count" x="396" y="335">{Math.round(share*answered)}</text><text className="dx-count" x="544" y="335">{Math.round(share*passed)}</text>
      <text className="dx-end" x="396" y="357">answered</text><text className="dx-end" x="396" y="379">by the AI</text>
      <text className="dx-end" x="544" y="357">passed to</text><text className="dx-end" x="544" y="379">an agent</text>
    </svg>
  </figure>
}
