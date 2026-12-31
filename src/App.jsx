import monogram from './art/k-nav.svg?inline'
import doorJames from './art/prints-v24/print-door-james.jpg'
import DoorJamesStudy from './DoorJamesStudy.jsx'
import './door-james.css'
import Essay, { essay } from './Essay.jsx'
import qualitas from './art/prints-v24/print-qualitas-pro.jpg'
import TradityStudy from './TradityStudy.jsx'
import './tradity.css'
import LecternStudy from './LecternStudy.jsx'
import './lectern.css'
import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import lectern from "./art/prints-v24/print-lectern.jpg";
import tradity from "./art/prints-v24/print-tradity.jpg";
import { pageview, privacyState, production, setPaused } from './analytics.js'

const work = {
  'qualitas-pro': {
    id: 'qualitas-pro', title: 'Qualitas Pro', next: 'lectern',
    art: qualitas, height: 232,
    alt: 'A training certificate and an equipment inspection checklist.',
    summary: 'A training and inspection solution for regulated companies.',
  },
  lectern: {
    id: 'lectern', title: 'Lectern', art: lectern, height: 249, next: 'tradity',
    alt: 'Study cards with a graph and a pencil on a sage green background.',
    summary: 'I built a study tool so I could make flashcards and practise for exams without giving AI the same context over and over.',
  },
  tradity: {
    id: 'tradity', title: 'Tradity', art: tradity, height: 231, next: 'cgi-door-james',
    alt: 'A lime and cobalt trading game on a phone beside euro coins.',
    summary: 'I shaped a financial education app, coordinated the designers and got the project ready for a developer.',
  },
  'cgi-door-james': {
    id: 'cgi-door-james', title: 'CGI / Door James', next: 'qualitas-pro',
    art: doorJames, height: 231,
    alt: 'An indigo-printed support ticket points to a room on a red office floor plan.',
    summary: 'I redesigned support for a workplace booking app.',
  }
}
const projects = Object.values(work)

function Header({ route }) {
  return <header className={route ? 'topline qp-header' : 'topline index-nav'}>
    {!route && <a className="home-link" href="#work" aria-label="Kai Küppers, home">
      <img className="home-mark" src={monogram} alt="" width="40" height="40"/>
    </a>}
    {route && <a className="identity" href="#work" aria-label="Kai Küppers, all work">
      <span>Kai Küppers</span>
    </a>}
    <nav aria-label="Portfolio">
      {route ? <>
        <a href="#work" className="nav-back"><ArrowLeft />All work</a>
        {projects.map(p => <a key={p.id} href={'#'+p.id} aria-current={route === p.id?'page':undefined}>{p.title}</a>)}
      </> : <>
        <a href="#projects" aria-current="page">Work</a>
        <a href="https://www.linkedin.com/in/kai-k%C3%BCppers-368ab7206/" target="_blank" rel="noopener noreferrer">LinkedIn<ArrowUpRight /></a>
      </>}
    </nav>
  </header>
}

function Home(){
  return <main className="home">
    <div className="hero">
      <h1 className="display">Kai Küppers</h1>
      <p>Looking for a product management internship</p>
    </div>
    <section id="projects" aria-label="Selected projects">
      {projects.map(p => (
        <section key={p.id} className="project" aria-labelledby={p.id+'-title'}>
          <a href={'#'+p.id} className={'cover '+p.id} aria-label={'Explore '+p.title} aria-describedby={p.id+'-summary'}>
            <div className="cover-art">
              <img src={p.art} alt={p.alt} width="681" height={p.height} />
            </div>
            <div className="cover-heading">
              <h2 className="display" id={p.id+'-title'}>{p.title}</h2>
              <ArrowUpRight weight="regular" aria-hidden="true"/>
            </div>
            <p id={p.id+'-summary'}>{p.summary}</p>
          </a>
        </section>
      ))}
    </section>
    <footer className="writing">
      <a className="essay-link" href={'#'+essay.id}>
        <span className="display">{essay.title}</span>
        <ArrowUpRight weight="regular" aria-hidden="true"/>
      </a>
    </footer>
  </main>
}

function QualitasTimeline(){
  return <figure className="qp-flow" aria-label="How Qualitas reaches a company">
    <div className="qp-grid">
      <h2 className="qp-party qp-provider" id="provider">On the safety provider’s job</h2>
      <h2 className="qp-party qp-customer" id="customer">Inside the customer’s company</h2>
      <div className="qp-run qp-old">
        <h2 id="trial">What happened</h2>
        <p className="qp-wide">We went to firms with fewer than 50 employees</p>
        <p className="qp-small">Firms under 50 employees</p>
      </div>
      <div className="qp-actions qp-old qp-steps" role="group" aria-labelledby="trial provider">
        <p>Trains staff, inspects equipment</p>
        <p>Makes the record, without Qualitas</p>
      </div>
      <div className="qp-results qp-old qp-steps" role="group" aria-labelledby="trial customer">
        <div>
          <div className="qp-entry"><strong>Qualitas comes in here</strong><p>One more tool to set up, fill with data and fit into the week</p></div>
          <p className="qp-under">They entered their data</p>
        </div>
        <strong>Never used it for certificates</strong>
        <strong>No paying software customers</strong>
      </div>
      <div className="qp-run qp-new">
        <h2 id="test">What we’re testing</h2>
        <p className="qp-wide">Firms with 50–250 employees, through a provider they already trust</p>
        <p className="qp-small">Firms with 50–250, through a provider they trust</p>
      </div>
      <div className="qp-source qp-new qp-steps" role="group" aria-labelledby="test provider">
        <div>
          <div className="qp-entry">
            <strong>Qualitas comes in here</strong>
            <p className="qp-wide">The provider records the training or inspection in it, as part of a job it’s already doing</p>
            <p className="qp-small">Records a job the provider is already doing</p>
          </div>
          <strong className="qp-under">First: will a partner use it on a real job?</strong>
        </div>
      </div>
      <div className="qp-receive qp-new qp-steps" role="group" aria-labelledby="test customer">
        <p>Gets the record, and an introduction to the software</p>
        <strong>Then: will they use the record?</strong>
        <strong>Will they pay for it?</strong>
      </div>
    </div>
  </figure>
}

function QualitasStudy({project:p}){
  return <main className="case qualitas-pro">
    <header className="qp-opening">
      <div>
        <h1 className="display"><span>We had a finished</span>{' '}<span>product. We had no</span>{' '}<span>software customers.</span></h1>
      </div>
      <div className="qp-intro">
        <h2>What is Qualitas Pro?</h2>
        <p>Qualitas Pro keeps employee training certificates and equipment inspection records in one place. A company can see what’s due and pull up the records when an auditor asks.</p>
        <p className="qp-note">I led technical development.</p>
      </div>
    </header>
    <section className="qp-buyer qp-spread" aria-labelledby="buyer-title">
      <h2 id="buyer-title">Our co-founder came from that area, but he isn’t the customer.</h2>
      <p>He did safety training and equipment inspections, and he kept seeing clients whose certificates weren’t in order. He knew the work. We took what he saw as more evidence than it was.</p>
      <p>We figured small firms had tight budgets and little time to set up software. For what each contract was worth, they were expensive to reach. Some established tools were built for larger customers, but a gap at the small end didn’t mean there was a market in it.</p>
    </section>
    <section className="qp-pivot" aria-labelledby="pivot-title">
      <h2 className="qp-section-label" id="pivot-title">Pivot</h2>
      <p className="qp-lead">Now we’re trying to bring it in through the people who make those records: safety providers.</p>
      <QualitasTimeline/>
      <div className="qp-partner qp-spread">
        <h3>The provider is already there when the record gets made.</h3>
        <p>The plan is a free partner license and a small referral commission. The provider uses Qualitas for its own job, then introduces it to the customer.</p>
      </div>
    </section>
    <section className="qp-audit" aria-labelledby="learned-title">
      <h2 className="qp-section-label" id="learned-title">What I learned</h2>
      <div className="qp-spread">
        <div>
          <h3>Talk to customers before you build.</h3>
          <p>Instead of asking “Would you use this?” I’d ask the person who would pay about things that already happened. That’s what stuck with me from <a href="https://www.momtestbook.com/" rel="noreferrer">The Mom Test</a>.</p>
        </div>
        <div>
          <ul role="list">
            <li>What happened at your last audit?</li>
            <li>What have you already tried?</li>
            <li>Have you spent time or money fixing it?</li>
          </ul>
          <p>I’d still check what’s already on the market instead of relying on one person’s account. But I’d start selling before the platform was finished, and keep building it while selling it. That’s how I’d find out what people would actually pay for.</p>
        </div>
      </div>
    </section>
    <footer className="case-foot">
      <a className="next-project" href={'#'+p.next} aria-label="Next project, Lectern">
        <span>Next project</span><b>Lectern<ArrowUpRight weight="thin"/></b>
      </a>
      <a className="all-work" href="#work"><ArrowLeft weight="bold"/>All work</a>
    </footer>
  </main>
}

function CaseStudy({project:p}){
  if(p.id === 'lectern') return <LecternStudy next={work[p.next]}/>
  if(p.id === 'qualitas-pro') return <QualitasStudy project={p}/>
  if(p.id === 'cgi-door-james') return <DoorJamesStudy next={work[p.next]}/>
  return <TradityStudy next={work[p.next]}/>
}

function AnalyticsNotice() {
  const [state, setState] = useState(privacyState)
  useEffect(() => {
    function sync() { setState(privacyState()) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return <footer className="analytics-notice">
    <span>I use self-hosted Umami to count page views, referring sites and campaign links without cookies.</span>
    <span aria-live="polite">
      {state === 'disabled' ? 'Analytics is off in this browser.' :
        state === 'session' ? 'Analytics is off for this visit.' :
        <button type="button" onClick={() => setState(setPaused(state === 'on'))}>
          {state === 'on' ? 'Opt out of analytics' : 'Opt back in to analytics'}
        </button>}
    </span>
  </footer>
}

function routeFromHash(){
  const key=window.location.hash.slice(1)
  return key === essay.id || Object.hasOwn(work,key) ? key : ''
}
export function App(){
  const [route,setRoute]=useState(routeFromHash)
  const shell=useRef(null)
  const lastRoute=useRef(null)
  useEffect(()=>{
    function navigate(){
      setRoute(routeFromHash())
      if(window.location.hash==='#projects')document.getElementById('projects')?.scrollIntoView()
      else window.scrollTo(0,0)
    }
    function escape(e){if(e.key==='Escape' && routeFromHash()) window.location.hash='work'}
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', escape)
    return ()=>{window.removeEventListener('hashchange',navigate);window.removeEventListener('keydown',escape)}
  },[])
  useEffect(()=>{
    const title = route === essay.id ? essay.title : work[route]?.title
    document.title=(title ? title+' · ' : '')+'Kai Küppers — Product management'
    if (lastRoute.current!==null) {
      const returnCard=(!route && lastRoute.current)?shell.current.querySelector(lastRoute.current === essay.id ? '.essay-link' : '.cover.'+lastRoute.current):null
      const target=returnCard || shell.current
      target.focus({preventScroll:true})
      if(window.location.hash==='#projects')document.getElementById('projects')?.scrollIntoView()
      else if(returnCard && (window.innerWidth < 720 || lastRoute.current === essay.id || lastRoute.current === 'cgi-door-james')) returnCard.scrollIntoView({block:'nearest'})
    }
    lastRoute.current=route
    pageview(route)
  },[route])
  return <div ref={shell} className="sheet" tabIndex={-1}>
    <Header route={route}/>
    {route === essay.id ? <Essay/> : route?<CaseStudy key={route} project={work[route]}/>:<Home/>}
    {production && <AnalyticsNotice/>}
  </div>
}
