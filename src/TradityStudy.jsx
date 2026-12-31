import React, { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { Heart } from '@phosphor-icons/react/dist/csr/Heart'
import { Check } from '@phosphor-icons/react/dist/csr/Check'
import { LockSimple } from '@phosphor-icons/react/dist/csr/LockSimple'
import association from './art/tradity-association.webp'

// Each bin counts students with the same simulated return.
const prizeLine = 39
const distributions = [
  ['Everything on one stock', 'tx-bet', 6, [1,0,1,0,1,2,1,0,0,1,0,1,0,2,3,1,3,0,0,2,5,0,1,3,2,2,5,2,2,2,2,0,5,1,2,0,1,2,0,1,0,1,1,0,0,0,0,1]],
  ['Spread across a fund', 'tx-fund', 22, [1,0,4,2,5,4,8,8,3,4,8,4,4,3,1,1]]
]

function Season() {
  return <figure className="tx-season" aria-label="A simulation of 120 students, decided by chance alone.">
    <h3>In this simulation, all ten winners bet on one stock. So did the ten who lost the most.</h3>
    <div className="tx-field" style={{'--line': prizeLine / 60 * 100 + '%'}}>
      <span className="tx-prize">Top ten<span> win prizes</span></span>
      {distributions.map(([label, group, start, bins]) =>
        <div key={label} className={'tx-row ' + group} style={{'--rows': Math.max(...bins) + 1}}>
          <b>{label}</b>
          <div aria-hidden="true">
            {bins.flatMap((count, i) => Array.from({length: count}, (_, y) =>
              <i key={i+'-'+y} className={start+i >= prizeLine ? 'won' : ''} style={{'--x': start+i, '--y': y}}/>
            ))}
          </div>
        </div>
      )}
      <p className="tx-axis"><span>−40%</span><span>Return after six weeks</span><span>+40%</span></p>
    </div>
  </figure>
}

const choices = ['It copies an index', 'A manager picks the stocks', 'It pays fixed interest']
function Question({ wrong = [], passed, pick, children }) {
  const id = useId()
  return <>
    <div className="tx-bar"><small>Licence, week 1</small><strong>Funds and ETFs</strong></div>
    <div className="tx-body">
      <p className="tx-lives">
        <span>Tries left</span>
        <span role="img" aria-label={3 - wrong.length}>
          {[0,1,2].map(i => <Heart key={i} weight={i < 3 - wrong.length ? 'fill' : 'regular'}/>)}
        </span>
      </p>
      <h4 id={id}>What does an ETF do?</h4>
      <div className="tx-options" role="group" aria-labelledby={id}>
        {choices.map((label, i) => {
          const disabled = passed || wrong.includes(i)
          const correct = passed && i === 0
          return <button key={label} type="button" aria-disabled={disabled}
            className={correct ? 'ok' : wrong.includes(i) ? 'no' : ''}
            onClick={() => { if (!disabled) pick?.(i) }}>
            {label}{correct && <Check weight="bold"/>}
          </button>
        })}
      </div>
      <p className="tx-answer" role="status">{children}</p>
    </div>
  </>
}

const topics = ['Funds and ETFs', 'Single stocks', 'Gold and commodities', 'Crypto']
function TradeExample() {
  const [fund,setFund] = useState(true)
  return <figure className="tx-canvas tx-trade" aria-label="Example of applying diversification in a play-money trade">
    <div className="tx-lesson">
      <span>The lesson</span>
      <h4>Diversification</h4>
      <p>A broad stock ETF spreads your money across many companies.</p>
      <svg viewBox="0 0 260 135" aria-hidden="true">
        <g fill="none" stroke="#193fbe" strokeWidth="2.5">
          <path d="M130 32V62Q130 72 120 72H29Q19 72 19 82V94M130 68V94M75 72V94M130 55Q130 72 140 72H231Q241 72 241 82V94M185 72V94"/>
        </g>
        <rect x="81" y="1" width="98" height="47" rx="23" fill="#022fe5"/>
        <text x="130" y="33" textAnchor="middle" fill="#fff" fontSize="25" fontWeight="700">ETF</text>
        {[19,75,130,185,241].map((x,i)=>
          <g key={x} transform={`translate(${x} 115)`}>
            <rect x="-19" y="-19" width="38" height="38" rx="9" fill={['#2d5bd7','#ed712d','#13364c','#167155','#6748b7'][i]}/>
            <path d={['M-11 9L0-10 11 9Z','M-10-9H10V9H-10Z','M0-11 11 0 0 11-11 0Z','M-10 10Q-13-9 10-10Q12 11-10 10','M-10 9V-9L10 9V-9Z'][i]} fill="white"/>
          </g>)}
      </svg>
    </div>
    <div className="tx-phone">
      <div className="tx-bar"><small>Example trade · Play money</small><strong>Invest €100</strong></div>
      <div className="tx-body">
        <div className="tx-choices" role="group" aria-label="Compare investments">
          {['Broad ETF','Single stock'].map((label,i)=>{
            const selected=fund===(i===0)
            return <button key={label} type="button" aria-pressed={selected} onClick={()=>setFund(i===0)}>
              {label}<span>{selected && <Check weight="bold" aria-hidden="true"/>}</span>
            </button>
          })}
        </div>
        <div className="tx-allocation" role="status">
          <strong>{fund?'Many companies':'One company'}</strong>
          <div aria-hidden="true">{(fund?['#2d5bd7','#ed712d','#13364c','#167155','#6748b7']:['#2d5bd7']).map(color=><i key={color} style={{background:color}}/>)}</div>
          <p>{fund?'If one company falls, it affects only part of your €100.':'All €100 moves with the price of one company’s shares.'}</p>
        </div>
      </div>
    </div>
  </figure>
}

const doors = {
  Licence: <><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M6.5 10h5M6.5 14h4"/><rect x="14.5" y="9" width="3.5" height="5.5"/></>,
  Learn: <><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.4c.7.7 1 1.6 1 2.6h6c0-1 .3-1.9 1-2.6A6 6 0 0 0 12 3z"/></>,
  Bank: <><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20.5h18"/></>,
  Market: <><path d="M4 19h16"/><path d="M5 15l4-4 3 3 6-7"/><path d="M14 7h4v4"/></>
}

function Avatar() {
  const id = useId()
  return <svg className="tx-figure" viewBox="0 0 48 48">
    <defs>
      <clipPath id={id+'head'}><circle cx="24" cy="24" r="24"/></clipPath>
      <radialGradient id={id+'skin'} cx=".36" cy=".34" r=".75">
        <stop stopColor="#6c8bff"/><stop offset="1" stopColor="#022fe5"/>
      </radialGradient>
    </defs>
    <g clipPath={'url(#'+id+'head)'}>
      <rect width="48" height="48" fill={'url(#'+id+'skin)'}/>
      <g className="tx-turn">
        <path d="M-76 -4H72V13Q60 17 48 13Q36 8 24 13Q12 17 0 13Q-4 30 -26 33Q-48 30 -52 13L-76 13Z" fill="#f58a2c"/>
        <circle cx="16.5" cy="26" r="2.9" fill="#0d1437"/>
        <circle cx="31.5" cy="26" r="2.9" fill="#0d1437"/>
        <path d="M18.5 33.5Q24 38 29.5 33.5" fill="none" stroke="#0d1437" strokeWidth="2.2" strokeLinecap="round"/>
      </g>
    </g>
  </svg>
}

const stages = [
  ['walk',900], ['back',2250], ['open',2650], ['enter',3150],
  ['quiz',3650], ['tap',5800], ['pass',6150], ['earned',7050],
  ['return',11000], ['next',12500]
]
function TowerDoors() {
  return <div className="tx-doors">
    {Object.entries(doors).map(([name, icon]) =>
      <div key={name}>
        <span>{name}</span>
        <i><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg></b></i>
      </div>
    )}
  </div>
}

function Tower() {
  const game = useRef(null)
  const floor = useRef(null)
  const [step,setStep] = useState(0)
  const [mode,setMode] = useState('idle')
  const nextWeek = mode === 'done' || mode === 'reduced'
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setMode('reduced')
      return
    }
    const start = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      setMode(current => current==='idle' ? (reduce?'reduced':'playing') : current)
    }, {threshold: 0.9})
    const reset = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return
      setMode('idle')
      setStep(0)
    })
    start.observe(floor.current)
    reset.observe(game.current)
    return () => {
      start.disconnect()
      reset.disconnect()
    }
  }, [])
  useEffect(()=>{
    if(mode!=='playing')return
    const timers=stages.map(([stage, delay],i)=>setTimeout(()=>{
      if(stage==='next')setMode('done')
      else setStep(i+1)
    },delay))
    return ()=>timers.forEach(clearTimeout)
  },[mode])
  const active = stages.slice(0,nextWeek ? stages.length : step).map(([name])=>'to-'+name)
  const passed = active.includes('to-pass')
  const returned = active.includes('to-return')
  return <figure ref={game} className={['tx-canvas tx-game', ...active].join(' ')}>
    <div className="tx-phone" role="img" aria-label="The player earns a Funds and ETFs licence in Week 1. The following week, the player moves up to Week 2, Single stocks. Week 3 stays locked.">
      <div inert>
        <div className="tx-top"><b>tradity</b>{nextWeek && <span>One week later</span>}</div>
        <div className="tx-tower">
          {[3,2,1].map(week=>{
            const current=week===(nextWeek ? 2 : 1)
            const complete=week===1 && returned
            return <div key={week} ref={week===1 ? floor : null} className={'tx-floor '+(current?'now':complete?'complete':'later')}>
              <div className="tx-shaft"/>
              <div>
                <div className="tx-band">
                  <b>Week {week}</b><span>{topics[week-1]}</span>
                  {complete ? <Check weight="bold"/> : !current && <LockSimple weight="fill"/>}
                </div>
                {current ? <TowerDoors/> : complete ? <div className="tx-completed">Licence earned <Check weight="bold"/></div>
                  : <div className="tx-windows">{Object.keys(doors).map(name => <i key={name}/>)}</div>}
              </div>
            </div>
          })}
          <div className="tx-walker"><Avatar/></div>
        </div>
        <div className="tx-sheet">
          <Question passed={passed}>{passed ? <b>Correct.</b> : 'Pass it to get your licence.'}</Question>
          <div className="tx-earned">
            <Avatar/>
            <div className="tx-card">
              <small>Trading licence</small><strong>Funds and ETFs</strong><span>Week 1</span>
              <em><Check weight="bold"/></em><i/><i/>
            </div>
            <h4>Licence earned.</h4><p>You can buy funds now.</p>
          </div>
        </div>
      </div>
    </div>
    {mode==='done' && <button className="tx-playback" type="button"
      onClick={()=>{setStep(0);setMode('playing')}}>
      Replay
    </button>}
  </figure>
}

const timetable = [
  ['Maths','English','Biology','German','History'],
  ['German','Sport','Maths','English','Physics'],
  ['English','Sport','Politics','Maths','German'],
  ['Music','History','French','Chemistry','Maths']
]
function SchoolWeek() {
  return <figure className="tx-canvas tx-week">
    <table>
      <caption>A school week with one short Tradity slot</caption>
      <thead><tr>{['Mon','Tue','Wed','Thu','Fri'].map(day => <th key={day} scope="col">{day}</th>)}</tr></thead>
      <tbody>
        {timetable.map((row, i) =>
          <tr key={i}>{row.map((subject, j) => subject === 'Politics'
            ? <td key={j} className="tx-slot"><span>{subject}</span><b><span>Tradity</span> <span>15–20 min</span></b></td>
            : <td key={j}>{subject}</td>)}</tr>
        )}
      </tbody>
    </table>
  </figure>
}

export default function TradityStudy({ next }) {
  return <main className="case qualitas-pro tradity-study">
    <header className="qp-opening">
      <div>
        <h1 className="display"><span>The best way to win</span> <span>a finance game</span> <span>was to gamble.</span></h1>
      </div>
      <div className="qp-intro">
        <h2>What is Tradity?</h2>
        <p>Tradity is a stock market game for schools. Students invest play money at real prices and compete for six weeks. WHU students have been running it since 2014.</p>
        <a className="tx-link" href="https://tradity.de" target="_blank" rel="noreferrer">See Tradity<ArrowUpRight weight="bold" aria-hidden="true" /></a>
      </div>
    </header>
    <section className="tx-section" aria-labelledby="tx-start">
      <h2 className="qp-section-label" id="tx-start">Where it stood</h2>
      <div className="tx-start">
        <div className="tx-rating">
          <p><b>3.6</b><span>out of 5 in the <a href="https://apps.apple.com/de/app/tradity/id1533074859" target="_blank" rel="noreferrer">App Store</a></span></p>
          <p>It was a bad app, and the reviews showed it.</p>
        </div>
        <div>
          <h3 className="tx-head">The game itself was criticised too.</h3>
          <p>Whoever made the most money in six weeks won the prizes. The newspaper FAZ <a href="https://www.faz.net/aktuell/finanzen/boersenspiele-zockerei-oder-gelungene-finanzbildung-accg-200758096.html" target="_blank" rel="noreferrer">asked whether games like this teach finance or gambling</a>. In six weeks, one lucky bet beats every sensible portfolio.</p>
        </div>
      </div>
      <Season />
    </section>
    <section className="tx-section" aria-label="School coordinator feedback">
      <p className="qp-lead">Every school has a local coordinator who runs the competition there. I asked them what works and what doesn’t.</p>
      <ul className="tx-problems" role="list">
        <li>
          <h3>The app isn’t reliable.</h3>
          <p>It went down for two days of maintenance in the middle of the competition. That killed the vibe.</p>
        </li>
        <li>
          <h3>The prizes reward gambling.</h3>
          <p>The highest returns win, so students take the biggest risks.</p>
        </li>
        <li>
          <h3>Phones aren’t allowed at school.</h3>
          <p>That makes it harder to get students talking about Tradity.</p>
        </li>
      </ul>
      <div className="tx-experts">
        <img src={association} alt="Logo of the financial education association I spoke to" width="360" height="360" />
        <div>
          <h3 className="tx-head">Then I asked people who do this full time.</h3>
          <p>Through the WHU network I reached an association that works on financial education for students. They told me what had worked for them and what had failed. The decisions below started there.</p>
        </div>
      </div>
    </section>
    <section className="tx-section" aria-labelledby="tx-decided">
      <h2 className="tx-decisions" id="tx-decided">Product decisions</h2>
      <p className="tx-subtitle">Funding from a bank meant we could hire a design studio. Before briefing them, I worked out what needed to change in the game.</p>
      <p className="qp-note tx-credit">The app screens below are a first draft, not the final design. Designed by <a href="https://ixdp.de" target="_blank" rel="noreferrer">ixdp.</a> and redrawn here in English.</p>
      <div className="tx-pair">
        <div>
          <p className="tx-heard">You could win without learning anything.</p>
          <h3>Learning moves into the game.</h3>
          <p>You learn what something is before you can buy it. Funds come first. Crypto has to wait.</p>
        </div>
        <TradeExample />
      </div>
      <div className="tx-pair">
        <div>
          <p className="tx-heard">The thrill of a big bet kept students coming back.</p>
          <h3>Progress has to do that job.</h3>
          <p>Every week opens a new floor with a new topic. Behind the licence door is a short test, and passing it unlocks something new to buy.</p>
        </div>
        <Tower />
      </div>
      <div className="tx-pair">
        <div>
          <p className="tx-heard">Phones aren’t allowed at school.</p>
          <h3>Tradity goes into the classroom.</h3>
          <p>It grows beyond the app, so a teacher can easily use it with the class once a week.</p>
        </div>
        <SchoolWeek />
      </div>
    </section>
    <section className="tx-section qp-audit" aria-labelledby="tx-next">
      <h2 className="qp-section-label" id="tx-next">What’s next</h2>
      <div className="qp-spread">
        <h3>In January, it goes to the developers.</h3>
        <p>I’m finalising the design with the studio, then handing it over to the developers. I coordinate both.</p>
      </div>
    </section>
    <footer className="case-foot">
      <a className="next-project" href={"#"+next.id} aria-label={"Next project, "+next.title}><span>Next project</span><b>{next.title}<ArrowUpRight weight="thin" /></b></a>
      <a className="all-work" href="#work"><ArrowLeft weight="bold" />All work</a>
    </footer>
  </main>
}
