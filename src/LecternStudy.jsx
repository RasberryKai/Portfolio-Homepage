import ReviewExample from './ReviewExample.jsx'
import React, { useRef, useState } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { Check } from '@phosphor-icons/react/dist/csr/Check'

const tools = ['Slide tool', 'Claude', 'Card tool', 'Anki']
const before = [
  [3, 'A card doesn’t make sense'],
  [1, 'Paste the card in and ask'],
  [0, 'Look for the slide it came from'],
  [1, 'Ask for a better card'],
  [2, 'Check the new version'],
  [3, 'Import it and carry on']
]
const now = ['A card doesn’t make sense', 'Ask right next to it', 'Its slide is already open', 'Accept the fix and carry on']

function CardJourney() {
  // Each bend lines up with the next tool. On phones the sequence runs down the page.
  const across = before.map(([lane], i) => i ? `H${i}V${lane + .3}` : `M0 ${lane + .3}`).join('')
  const down = before.map(([lane], i) => i ? `V${i + .5}H${lane + .5}` : `M${lane + .5} .5`).join('')
  return <figure className="lx-route" aria-label="Fixing one flashcard, before Lectern and with it">
    <section className="lx-old" aria-labelledby="lx-before">
      <div className="lx-run">
        <h3 id="lx-before">Before</h3>
        <p>Four tools, and I carried everything between them</p>
      </div>
      <div className="lx-lanes">
        {tools.map((name, lane) => <span key={name} className="lx-tool" style={{'--lane':lane}} aria-hidden="true">{name}</span>)}
        <svg className="lx-wide" viewBox="0 0 6 4" preserveAspectRatio="none" aria-hidden="true"><path d={across}/></svg>
        <svg className="lx-tall" viewBox="0 0 4 6" preserveAspectRatio="none" aria-hidden="true"><path d={down}/></svg>
        <ol role="list">
          {before.map(([lane, label], step) => <li key={label} style={{'--lane':lane, '--step':step}}>
            <b>{tools[lane]}</b> <span>{label}</span>
          </li>)}
        </ol>
      </div>
    </section>
    <section className="lx-new" aria-labelledby="lx-now">
      <div className="lx-run"><h3 id="lx-now">Now</h3><p>One window</p></div>
      <div className="lx-line">
        <span className="lx-tool" aria-hidden="true">Lectern</span>
        <ol role="list">{now.map(label => <li key={label}>{label}</li>)}</ol>
      </div>
    </section>
  </figure>
}

const themes = [
  ['Research and evidence', 4, 10, 40, 60],
  ['Personality', 2, 4, 50, 75],
  ['Influence and relationships', 1, 5, 20, 60],
  ['Group performance and decisions', 1, 7, 14, 29],
  ['Prejudice and diversity', 0, 8, 0, 25]
]
function Ring({level}) {
  return <i className={'lx-ring '+level} aria-hidden="true"/>
}

function TopicMap() {
  return <figure className="lx-shot">
    <div className="lx-canvas lx-map">
      <div className="lx-themes">
        <strong className="lx-title">Topic map</strong>
        <p className="lx-count"><span>All themes</span><span>12 / 80 solid</span></p>
        {themes.map(([title, count, total, solid, attempted], index) =>
          <div className="lx-theme" key={title}>
            <p><b>{title}</b><span>{count} / {total}</span></p>
            <div className="lx-bar" aria-hidden="true"><i style={{width:attempted+'%'}}/><b style={{width:solid+'%'}}/></div>
            {index === 2 && <ul role="list">
              <li>Improve persuasion attempts<Ring level="solid"/></li>
              <li className="on">Explain bystander inaction<Ring level="shaky"/></li>
              <li>Assess workplace dynamics<Ring level="open"/></li>
            </ul>}
          </div>)}
      </div>
      <div className="lx-panel lx-topic">
        <strong className="lx-title">Explain bystander inaction</strong>
        <p className="lx-level"><Ring level="shaky"/>Shaky</p>
        <small>What you should be able to do</small>
        <ul role="list">
          <li>Explain inaction through diffusion of responsibility</li>
          <li>Explain it through evaluation apprehension</li>
          <li>Spot pluralistic ignorance in unclear situations</li>
        </ul>
        <small>Where it’s taught</small>
        <p className="lx-source">Psych 3, page 16</p>
        <span className="lx-btn lx-primary">Practice topic</span>
      </div>
    </div>
  </figure>
}

function Exponential() {
  return <><var>e</var><sup><var>x</var></sup></>
}
const answers = [
  [<>2<var>x</var> · <Exponential/></>, 'You differentiated both factors and multiplied the results. The product rule changes one factor at a time and adds the two terms.'],
  [<>(<var>x</var><sup>2</sup> + 2<var>x</var>) <Exponential/></>, 'Differentiate one factor at a time and add the two terms. Both contain the exponential, so you can factor it out.'],
  [<>2<var>x</var> + <Exponential/></>, 'Adding is right, but each derivative still has to be multiplied by the other factor.']
]

function Practice() {
  const [choice, setChoice] = useState(null)
  const [retry, setRetry] = useState(false)
  const firstAnswer = useRef(null)
  function resetQuestion(event) {
    setRetry(true)
    setChoice(null)
    // Keep keyboard users in the exercise when the retry control disappears.
    if (event.detail === 0) firstAnswer.current?.focus({preventScroll:true})
  }
  const answered = choice !== null
  const correct = choice === 1
  const advanced = correct && !retry
  const hint = !answered ? 'Two good sessions make a skill solid.'
    : advanced ? 'Solid takes a second good session.'
    : correct ? 'A second try doesn’t raise the level.'
    : 'It comes back later in a new exercise.'
  return <figure className="lx-shot">
    <div className="lx-canvas lx-practice">
      <div className="lx-panel lx-exercise">
        <div>
          <small>Try it</small>
          <strong id="lx-question">Find the derivative.</strong>
          <p className="lx-math lx-formula"><var>f</var>(<var>x</var>) = <var>x</var><sup>2</sup> · <Exponential/></p>
        </div>
        <div className="lx-options" role="group" aria-labelledby="lx-question">
          {answers.map(([formula], index) =>
            <button key={index} ref={index === 0 ? firstAnswer : null} type="button" aria-disabled={answered} aria-pressed={choice === index}
              className={choice === index ? (correct ? 'ok' : 'no') : ''}
              onClick={() => { if (!answered) setChoice(index) }}>
              <i aria-hidden="true">{choice === index && correct && <Check weight="bold"/>}</i>
              <span className="lx-math">{formula}</span>
            </button>)}
        </div>
        <div className="lx-result" role="status">
          {answered ? <>
            <strong className={correct ? 'ok' : 'no'}>{correct ? 'Correct' : 'Incorrect'}</strong>
            <p>{answers[choice][1]}</p>
          </> : <p className="lx-quiet">Get it wrong on purpose. That’s the interesting part.</p>}
        </div>
        <div className="lx-skill">
          <span>Use the product rule</span>
          <span className="lx-move">
            {advanced && <><Ring level="open"/><s>Not yet</s><em aria-label="up to">↑</em></>}
            <Ring level={advanced ? 'shaky' : 'open'}/><b>{advanced ? 'Shaky' : 'Not yet'}</b>
          </span>
          <p>{hint}{answered && <button type="button" onClick={resetQuestion}>Try again</button>}</p>
        </div>
      </div>
    </div>
  </figure>
}

// Static examples: the captions tell each story and the SVG labels describe the example data.
function StudyWindow({title,blue=false,description,children}) {
  const shade=blue ? 'var(--sketch-blue)' : 'var(--ink)'
  return <svg className="lx-sketch" viewBox="0 0 620 350" role="img" aria-label={description}>
    <g stroke={shade}>
      <path d="M25 322Q277 318 590 320L566 336H38Z" fill="url(#lx-shade)" stroke="none"/>
      <rect x="24" y="17" width="572" height="303" rx="22" fill="var(--paper)"/>
      <path d="M25 82Q258 79 594 81" strokeWidth="2.2"/>
      <path d="M520 49h.1m18 0h.1m18 0h.1" strokeWidth="7"/>
    </g>
    <text x="53" y="62" className="lx-window-title" fill={shade}>{title}</text>
    {children}
  </svg>
}

function ScatteredMaterials() {
  return <svg className="lx-sketch" viewBox="0 0 620 350" role="img" aria-label="Course slides, flashcards and a separate topic list, with a question mark next to social loafing.">
    <defs>
      <pattern id="lx-shade" width="14" height="10" patternUnits="userSpaceOnUse">
        <path d="M-1 9L12-1M10 11L15 7" strokeWidth="1.2"/>
      </pattern>
    </defs>
    <path d="M16 315Q191 301 595 316L578 335 43 331Z" fill="url(#lx-shade)" stroke="none"/>
    <g transform="translate(16 45) rotate(-5)">
      <rect width="308" height="230" rx="18" fill="var(--paper)"/>
      <text x="25" y="42" className="lx-window-title">Slides</text>
      <path d="M2 61h303M231 31h.2m16 0h.2m16 0h.2"/>
      <rect x="28" y="84" width="115" height="81" rx="5" strokeWidth="2"/>
      <path d="M46 146v-37m0 37h79m-57-4v-13m19 13v-28m19 28V98M166 96h102m-102 17h75m-75 18h88" strokeWidth="3.4"/>
    </g>
    <g transform="translate(330 20) rotate(5)">
      <rect width="258" height="262" rx="19" fill="var(--paper)"/>
      <text x="20" y="42" className="lx-window-title">Flashcards</text>
      <path d="M0 60h255M219 31h.1m11 0h.1" strokeWidth="4"/>
      <rect x="24" y="85" width="206" height="119" rx="11" strokeWidth="2"/>
      <path d="M42 113h158m-158 18h83M41 156h167m-167 19h107" strokeWidth="2.5"/>
    </g>
    <g transform="translate(109 130) rotate(-1)">
      <rect width="402" height="193" rx="16" fill="var(--paper)"/>
      <text x="26" y="43" className="lx-window-title">Course topics</text>
      <path d="M1 61h398M27 91h13m-13 38h13m-13 38h13" strokeWidth="2.5"/>
      <text x="56" y="100">Bystander effect</text>
      <text x="56" y="138">Social loafing</text>
      <text x="56" y="176">Groupthink</text>
      <g stroke="var(--sketch-blue)">
        <path d="M228 131q50-12 83-4m-14-10 15 10-17 9" strokeDasharray="6 7"/>
        <path d="M325 106c4-30 59-22 40 4-10 13-23 9-20 28m2 17h.3" strokeWidth="6"/>
        <path d="M382 87l16-15m-8 31 20-4m-45-23 3-20"/>
      </g>
    </g>
  </svg>
}

function CoverageView() {
  return <StudyWindow title="Coverage view" blue description="Example coverage view. There’s material for the bystander effect and groupthink, but none yet for social loafing.">
    <text x="57" y="122" className="lx-window-label">Course topic</text>
    <text x="385" y="122" className="lx-window-label">Study material</text>
    {['Bystander effect','Social loafing','Groupthink'].map((topic,i)=>
      <g key={topic} transform={`translate(56 ${162+56*i})`}>
        <path d="M0-25H506" strokeWidth="1.2"/>
        <text y="11">{topic}</text>
        {i===1 ? <g>
          <circle cx="346" r="13" strokeDasharray="4 5" strokeWidth="2.5"/>
          <text x="375" y="10">Gap</text>
          <path d="M372 17q36-4 56 0" stroke="var(--sketch-blue)" strokeWidth="2"/>
        </g> : <g stroke="var(--sketch-blue)">
          <circle cx="346" r="14" strokeWidth="2.1"/>
          <path d="M338 0l6 6 14-17" strokeWidth="3.6"/>
          <text x="375" y="10" fill="var(--sketch-blue)">Covered</text>
        </g>}
      </g>)}
  </StudyWindow>
}

function ExerciseView({practice=false}) {
  return <StudyWindow title={practice?'Practice Mode':'Solve Cards'} blue={practice}
    description={practice ? 'Part B of the same exercise. For the answer x = 4, feedback points out that 2x = 4 still needs to be divided by two.' : 'One digital card asks for a derivative, a stationary point and its classification. All three answers go together.'}>
    <text x="56" y="128" className="lx-formula-ink">f(x) = x² − 4x + 3</text>
    {practice ? <>
      <g transform="translate(395 115)" stroke="var(--sketch-blue)">
        <path d="M18 0h37m34 0h36" strokeWidth="2"/>
        {['A','B','C'].map((part,i)=><g key={part} transform={`translate(${i*70} 0)`}>
          <circle r="19" strokeWidth="2" fill={i===1?'var(--sketch-blue)':'var(--paper)'}/>
          <text y="9" textAnchor="middle" fill={i===1?'white':'var(--sketch-blue)'}>{part}</text>
        </g>)}
      </g>
      <text x="56" y="181">B. Where is the derivative zero?</text>
      <rect x="55" y="205" width="115" height="80" rx="12" strokeWidth="2"/>
      <text x="112" y="255" textAnchor="middle" className="lx-formula-ink">x = 4</text>
      <path d="M185 245h32m-11-11 12 11-12 11" stroke="var(--sketch-blue)"/>
      <g className="lx-hint-ink">
        <path d="M244 202H561V286H244Z" fill="#e8edfa" stroke="none"/>
        <path d="M244 202v84" stroke="var(--sketch-blue)"/>
        <text x="261" y="235">You got to 2x = 4.</text>
        <text x="261" y="270">Divide both sides by 2.</text>
      </g>
    </> : <>
      <text x="56" y="169">A. Find the derivative.</text>
      <text x="56" y="206">B. Where is the derivative zero?</text>
      <text x="56" y="243">C. Minimum or maximum?</text>
      <path d="M56 259H560" strokeWidth="1.3"/>
      <text x="56" y="297" className="lx-formula-ink">2x − 4,  x = 4,  minimum</text>
      <path d="M198 302q47-6 80 0M464 278l19 18m-18 0 18-18" stroke="var(--sketch-blue)"/>
    </>}
  </StudyWindow>
}

function Comparison({label,before,after,children}) {
  return <div className="lx-change" role="group" aria-label={label}>
    <figure>{children[0]}<figcaption>{before}</figcaption></figure>
    <svg className="lx-then" viewBox="0 0 62 40" aria-hidden="true">
      <path d="M3 21Q30 19 58 20M40 3l18 17-18 17" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <figure>{children[1]}<figcaption>{after}</figcaption></figure>
  </div>
}

function Improvements() {
  return <div className="lx-changes">
    <Comparison label="Checking course coverage"
      before="I kept going back through my slides and flashcards. Had I covered every topic?"
      after="Now I can see which topics I have material for and which ones I’ve missed.">
      <ScatteredMaterials/>
      <CoverageView/>
    </Comparison>
    <Comparison label="From Solve Cards to Practice Mode"
      before="I put the whole exercise on one card. If I got it wrong, I couldn’t tell which step tripped me up."
      after="Now I work through one part at a time. Lectern checks each step, gives feedback and tracks the skills I practise.">
      <ExerciseView/>
      <ExerciseView practice/>
    </Comparison>
  </div>
}

export default function LecternStudy({next}) {
  return <main className="case qualitas-pro lectern-study">
    <header className="qp-opening">
      <div>
        <h1 className="display"><span>I spent my study</span>{' '}<span>time preparing</span>{' '}<span>to study.</span></h1>
      </div>
      <div className="qp-intro">
        <h2>What is Lectern?</h2>
        <p>Lectern is a Mac app that takes me from lecture slides to exam practice. Flashcards, a map of what the course expects and checked exercises all come from the same slides.</p>
        <a className="lx-repo" href="https://github.com/RasberryKai/Lectern/tree/dev" target="_blank" rel="noreferrer">See the code on GitHub<ArrowUpRight weight="bold" aria-hidden="true"/></a>
      </div>
    </header>
    <section className="lx-section" aria-labelledby="lx-problem">
      <div className="qp-spread">
        <h2 className="lx-head" id="lx-problem">Lectern started as two separate apps.</h2>
        <p>I built one to go through lecture slides and another to check the flashcards my Claude skill wrote. Every time a card in Anki didn’t make sense, I had to dig up the original slide. So I combined the two apps to keep each card and its slide side by side.</p>
      </div>
      <CardJourney/>
      <ReviewExample/>
    </section>
    <section className="lx-section" aria-labelledby="lx-students">
      <h2 id="lx-students" className="qp-lead">Before I built it, I asked other students how they study.</h2>
      <div className="lx-groups">
        <div><h3>Some had it sorted.</h3><p>ChatGPT made their flashcards and they were happy with that. Nothing for me to fix.</p></div>
        <div><h3>A lot of them were winging it.</h3><p>A few flashcards, a few mind maps, and no real idea what would help most. When I showed them my workflow, they wanted to know more.</p></div>
      </div>
    </section>
    <section className="lx-section" aria-label="Topic map and practice exercises">
      <div className="lx-pair">
        <div>
          <p className="lx-saw">They didn’t know what to work on next.</p>
          <h2>So Lectern keeps the list.</h2>
          <p>Lectern builds a topic map from course materials, uses it to generate practice questions, and tracks progress by skill.</p>
        </div>
        <TopicMap/>
      </div>
      <div className="lx-pair">
        <div>
          <p className="lx-saw">For math, everyone built their own practice app with Claude. Most weren’t happy with it.</p>
          <h2>So I’m building it once, properly.</h2>
          <p>I built and tested the question templates, grading and progress tracking. The AI picks a question type and writes the exercise using lectures and flashcards already in Lectern.</p>
        </div>
        <Practice/>
      </div>
    </section>
    <section className="lx-section" aria-labelledby="lx-wrong">
      <h2 className="qp-section-label" id="lx-wrong">Improving it</h2>
      <p className="qp-lead">Then I studied with it and fixed what annoyed me.</p>
      <Improvements/>
    </section>
    <section className="lx-section qp-audit" aria-labelledby="lx-next">
      <h2 className="qp-section-label" id="lx-next">What’s next</h2>
      <div className="qp-spread">
        <h3>In January, other students start using it.</h3>
        <p>I’m launching Lectern with selected fellow students. They’ll try it for their own semester, with their own courses and slides.</p>
      </div>
    </section>
    <footer className="case-foot">
      <a className="next-project" href={'#'+next.id} aria-label={'Next project, '+next.title}>
        <span>Next project</span><b>{next.title}<ArrowUpRight weight="thin"/></b>
      </a>
      <a className="all-work" href="#work"><ArrowLeft weight="bold"/>All work</a>
    </footer>
  </main>
}
