import React from 'react'
import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { ArrowDown } from '@phosphor-icons/react/dist/csr/ArrowDown'
import { ArrowBendUpLeft } from '@phosphor-icons/react/dist/csr/ArrowBendUpLeft'

export const essay = {
  id: 'working-with-ai-agents',
  title: 'How I work with AI agents'
}

function Development() {
  return <figure className="workflow development" aria-label="Dot coordinates Codex threads. Two independent QA slots share one screen.">
    <div className="actors"><strong>Dot</strong><ArrowRight aria-hidden="true"/><strong>Codex threads</strong></div>
    <div className="slots">
      {['QA A', 'QA B'].map(label => <div key={label}>
        <ArrowDown aria-hidden="true"/>
        <b>{label}</b>
        <span>Own build &amp; test data</span>
      </div>)}
    </div>
    <figcaption>One screen, one at a time</figcaption>
  </figure>
}

function DesignLoop() {
  return <figure className="workflow handoff" aria-label="Design and implementation feedback loop">
    <div className="actors"><strong>Claude</strong><ArrowRight aria-hidden="true"/><strong>Codex</strong></div>
    <div className="pair"><span>HTML &amp; CSS</span><span>SwiftUI</span></div>
    <div className="forward"><code>HANDOFF.md</code><ArrowRight aria-hidden="true"/></div>
    <figcaption><ArrowBendUpLeft aria-hidden="true"/>New component? Send back the file and line.</figcaption>
  </figure>
}

export default function Essay() {
  return <main className="essay">
    <article aria-labelledby="essay-title">
      <header>
        <div>
          <p className="byline">Writing <span aria-hidden="true">/</span> Kai Küppers</p>
          <h1 className="display" id="essay-title">{essay.title}</h1>
        </div>
        <p className="opening">I throw pretty much everything into Dot. A bug I’ve just noticed, a design I’m happy with, half an idea. Dot figures out which Codex thread should handle what.</p>
      </header>

      <section aria-labelledby="qa-title">
        <div>
          <h2 id="qa-title">Two builds, one Mac.</h2>
          <p>I set up two test versions of Lectern, QA A and QA B. Each has its own build directory and a library I can throw away. Neither touches my real library or uses live AI.</p>
          <p>Both can build at the same time. Only one can use the screen, though. I don’t want two agents clicking around on the same Mac. I try the change myself and tell Dot what feels off.</p>
        </div>
        <Development/>
      </section>

      <section aria-labelledby="design-title">
        <div>
          <h2 id="design-title">I design in Claude.</h2>
          <p>My design system in Claude mirrors the app. Green means I’m doing something. Blue means the AI is.</p>
          <p>Claude puts the HTML, CSS and assets on a design branch off <code>dev</code>. My decisions and the exact animation timings go in <code>HANDOFF.md</code>. If something’s unclear, Codex asks me.</p>
          <p>Codex uses <code>Theme.swift</code> and our shared SwiftUI components. When we add one, I send Claude the file and line number so the next design uses what we actually built.</p>
        </div>
        <DesignLoop/>
      </section>
    </article>
    <footer><a href="#work"><ArrowLeft aria-hidden="true"/>All work</a></footer>
  </main>
}
