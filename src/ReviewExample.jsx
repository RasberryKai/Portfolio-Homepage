import React, { useEffect, useRef, useState } from 'react'
import { Play } from '@phosphor-icons/react/dist/csr/Play'
import { ArrowClockwise } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { Check } from '@phosphor-icons/react/dist/csr/Check'

const question = 'How is that different from diffusion of responsibility?'
const original = 'Everyone reads the others’ calm as proof that nothing is wrong.'
const addition = 'In diffusion of responsibility, people see the emergency but expect someone else to act.'
const reply = 'Here, other people’s calm makes you think there’s no emergency. With diffusion of responsibility, you recognize it but assume someone else will act.'
const steps = {checking: [1150, 'source'], source: [1300, 'answer'], answer: [2650, 'proposal']}
const notices = {
  idle: 'Scripted demo', typing: 'Typing question…', checking: 'Question sent',
  source: 'Slide found', answer: 'Answer ready', proposal: 'Suggested edit',
  accepted: 'Edit accepted', discarded: 'Original kept'
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function Slide({highlight}) {
  return <div className={'lx-slide'+(highlight ? ' is-source' : '')}>
    <div aria-hidden="true"><b>Why nobody helps</b><i/><i/><i/></div>
    <span>Psych 3, slide 16</span>
  </div>
}

export default function ReviewExample() {
  const [phase, setPhase] = useState('idle')
  const [draft, setDraft] = useState('')
  const [invalid, setInvalid] = useState(false)
  const control = useRef(null)
  const composer = useRef(null)
  const idle = phase === 'idle'
  const typing = phase === 'typing'
  const pending = phase === 'proposal'
  const decided = phase === 'accepted' || phase === 'discarded'
  const running = typing || Boolean(steps[phase])
  const answered = phase === 'answer' || pending || decided

  // The composer fits even when the stacked card is taller than the viewport.
  // A manual question or playback takes precedence over an automatic start.
  useEffect(() => {
    const field = composer.current
    if (!idle || draft || !field || !window.IntersectionObserver) return
    let timer
    const threshold = 0.65
    const observer = new IntersectionObserver(entries => {
      clearTimeout(timer)
      const entry = entries[entries.length - 1]
      if (document.hidden || !entry.isIntersecting || entry.intersectionRatio < threshold) return
      timer = setTimeout(() => {
        if (document.hidden || field !== composer.current || field.value ||
            field === document.activeElement || field.readOnly) return
        observer.disconnect()
        setPhase(current => current === 'idle'
          ? (prefersReducedMotion() ? 'proposal' : 'typing')
          : current)
      }, 1000)
    }, {threshold})
    function watchVisiblePage() {
      clearTimeout(timer)
      observer.disconnect()
      if (!document.hidden) observer.observe(field)
    }
    watchVisiblePage()
    document.addEventListener('visibilitychange', watchVisiblePage)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', watchVisiblePage)
    }
  }, [idle, draft])

  useEffect(() => {
    if (typing) {
      // Use elapsed time so the typing speed doesn't depend on the refresh rate.
      const started = performance.now()
      let frame
      function type(now) {
        const count = Math.min(question.length, Math.ceil((now - started) / 1000 * question.length))
        setDraft(question.slice(0, count))
        if (now - started >= 1180) setPhase('checking')
        else frame = requestAnimationFrame(type)
      }
      frame = requestAnimationFrame(type)
      return () => cancelAnimationFrame(frame)
    }
    if (steps[phase]) {
      const [delay, next] = steps[phase]
      const timer = setTimeout(() => setPhase(next), delay)
      return () => clearTimeout(timer)
    }
  }, [phase])

  function start(play) {
    setInvalid(false)
    setDraft('')
    const instant = prefersReducedMotion()
    setPhase(instant ? 'proposal' : play ? 'typing' : 'checking')
    control.current?.focus({preventScroll:true})
  }
  function send(event) {
    event.preventDefault()
    if (!idle) return
    if (draft.trim() !== question) {
      setInvalid(true)
      composer.current?.focus({preventScroll:true})
      return
    }
    start(false)
  }
  function finish(result) {
    setPhase(result)
    control.current?.focus({preventScroll:true})
  }
  const action = idle ? 'Play demo' : running ? 'Skip to edit' : pending ? 'Accept edit' : 'Replay'
  return <figure className="lx-shot lx-walk" data-phase={phase} aria-label="Scripted flashcard demo">
    <div className="lx-canvas lx-review">
      <div className="lx-panel lx-chat">
        {idle || typing ? (
          <form onSubmit={send}>
            <label htmlFor="lx-composer">Ask about this card</label>
            <textarea id="lx-composer" aria-describedby="lx-hint" ref={composer} rows="3" maxLength={180}
              value={draft} placeholder={question} readOnly={typing} aria-invalid={invalid}
              autoComplete="off" spellCheck={false}
              onChange={event => {setDraft(event.target.value); setInvalid(false)}}
              onKeyDown={event => {
                if(event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  if (idle) send(event)
                }
              }}/>
            <div className="lx-send">
              <p id="lx-hint" role="status">{invalid ? 'This demo only answers the sample question.' :
                typing ? 'Typing the sample question…' : 'You can enter the sample question here.'}{draft && idle && draft.trim() !== question && <button type="button" className="lx-fill"
                onClick={() => {setDraft(question); setInvalid(false); composer.current?.focus()}}>Use sample question</button>}</p>
              <button className="lx-btn" type="submit" disabled={typing || !draft.trim()}>Send</button>
            </div>
          </form>
        ) : <>
          <p className="lx-ask">{question}</p>
          <div className="lx-reply" role="status">
            {answered ? <p>{reply}</p> :
              <p className="lx-checking">{phase === 'checking' ? 'Checking the slide…' : 'Found it on slide 16.'}</p>}
          </div>
          {phase !== 'checking' && <Slide highlight={phase === 'source'}/>}
        </>}
      </div>
      <div className="lx-panel lx-card">
        <div><small>Front</small><strong>What is pluralistic ignorance?</strong></div>
        <div className="lx-back">
          <small>Back{pending && <b> · Suggested edit</b>}</small>
          <p aria-live="polite">{original}{pending && <> <ins>{addition}</ins></>}{phase === 'accepted' && ' '+addition}</p>
        </div>
        <div className="lx-actions">
          <button type="button" ref={control} className="lx-btn lx-primary"
            onClick={() => running ? setPhase('proposal') : pending ? finish('accepted') : start(true)}>
            {idle && <Play weight="fill" aria-hidden="true"/>}
            {decided && <ArrowClockwise weight="bold" aria-hidden="true"/>}
            {action}
          </button>
          {pending && <button type="button" className="lx-btn" onClick={() => finish('discarded')}>Discard</button>}
          <span className="lx-state" role="status">{phase === 'accepted' && <Check weight="bold" aria-hidden="true"/>}{notices[phase]}</span>
        </div>
      </div>
    </div>
  </figure>
}
