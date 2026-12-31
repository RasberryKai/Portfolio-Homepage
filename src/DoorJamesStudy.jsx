import React from 'react'
import { Handover, Report } from './SupportExtras.jsx'
import SupportScene from './SupportScene.jsx'
import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight'

function SupportDetails() {
  return <div className="dj-abilities">
    <section aria-labelledby="dj-hand">
      <h4 id="dj-hand">Hand over to a person</h4>
      <p>The agent got the conversation and everything the AI had already checked. The customer didn’t have to start again.</p>
      <Handover/>
    </section>
    <section aria-labelledby="dj-report">
      <h4 id="dj-report">Report back</h4>
      <p>Regular reports showed us which issues kept coming up and how the automation was doing.</p>
      <Report/>
    </section>
    <p className="qp-note dj-report-note">Illustrative report</p>
  </div>
}

export default function DoorJamesStudy({ next }) {
  return <main className="case qualitas-pro doorjames-study">
    <header className="qp-opening">
      <div>
        <h1 className="display"><span>I was asked to answer</span> <span>tickets. I ended up</span> <span>fixing support.</span></h1>
      </div>
      <div className="qp-intro">
        <h2>What is Door James?</h2>
        <p>Door James is CGI’s office management app. Employees use it to book desks, meeting rooms and parking.</p>
      </div>
    </header>
    <section className="dj-section" aria-labelledby="dj-start">
      <h2 className="qp-section-label" id="dj-start">How it started</h2>
      <div className="dj-start">
        <div>
          <p className="qp-lead">After two or three days of full-time tickets, I kept seeing the same problems.</p>
          <p>When I called customers about a complex issue, I also asked how support had been for them. It was annoying for them and for me.</p>
        </div>
        <ul className="dj-problems" role="list">
          <li>
            <h3>Tickets were missing the basics.</h3>
            <p>I often had to write back and ask simple things, like which device they were on.</p>
          </li>
          <li>
            <h3>The same bug kept coming in.</h3>
            <p>I’d forward it to the developers. Before the fix was out, another 30 to 40 tickets came in about it.</p>
          </li>
        </ul>
      </div>
    </section>
    <section className="dj-section" aria-labelledby="dj-did">
      <h2 className="qp-section-label" id="dj-did">What I did about it</h2>
      <div className="dj-did">
        <p className="qp-lead">I worked out how to fix these problems, took the idea to my product manager and got ownership of it.</p>
        <p>I coordinated development and design to get it built. Several products on our platform needed the same support, so I designed one architecture they could all use, and helped with the implementation.</p>
      </div>
      <div className="dj-pair">
        <div>
          <p className="dj-was">A fix takes time, and the tickets kept coming.</p>
          <h3>Support registered it once. The AI told everyone else.</h3>
          <p>Customers talked to the AI first. If their issue was already known, it told them right away.</p>
        </div>
        <SupportScene />
      </div>
      <h3 className="dj-more">What else the AI could do</h3>
      <SupportDetails/>
    </section>
    <section className="dj-section" aria-labelledby="dj-result">
      <h2 className="qp-section-label" id="dj-result">Result</h2>
      <div className="dj-result">
        <p className="dj-number">30%</p>
        <div>
          <p className="qp-lead">We saved 30% on our support bill on average, including AI costs.</p>
          <p>That doesn’t count the support hours we saved, or the customers a bad support experience could have cost us.</p>
        </div>
      </div>
    </section>
    <footer className="case-foot">
      <a className="next-project" href={"#"+next.id} aria-label={"Next project, "+next.title}><span>Next project</span><b>{next.title}<ArrowUpRight weight="thin" /></b></a>
      <a className="all-work" href="#work"><ArrowLeft weight="bold" />All work</a>
    </footer>
  </main>
}
