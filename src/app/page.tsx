import type { CSSProperties } from "react";
import { GROUNDS } from "@/lib/grounds";
import Stage from "@/components/Stage";
import MessageForm from "@/components/MessageForm";
import Tools from "@/components/Tools";
import { awards, certifications, education, experience, more, person, projects, type Entry } from "@/content";

const short = (url: string) => url.replace(/^https:\/\/(www\.)?/, "");

function Entries({ title, items }: { title: string; items: Entry[] }) {
  if (!items.length) return null;
  return (
    <section className="entries">
      <h2>{title}</h2>
      <ul>
        {items.map((e) => (
          <li key={e.title + e.org}>
            <b>{e.href ? <a href={e.href}>{e.title}</a> : e.title}</b>
            <span>{e.org}</span>
            {e.when && <span>{e.when}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <Stage />
      <header>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#tools">Tools</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" data-scene>
          <h1 aria-label={person.name.join(" ")}>
            {person.name.map((w) => (
              <span key={w} aria-hidden="true">{[...w].map((c, i) => <i key={i}>{c}</i>)}</span>
            ))}
          </h1>
          <div className="intro">
            <p><b>{person.role}.</b> {person.intro}</p>
          </div>
        </section>

        <div id="work">
          {projects.map((p, i) => (
            <section className="chapter" id={p.id} key={p.id} style={{ "--own": GROUNDS[i + 1] } as CSSProperties} data-scene aria-labelledby={`${p.id}-h`}>
              <div className="panel">
                <h2 id={`${p.id}-h`}>{p.name}</h2>
                <p className="line">{p.line}</p>
                <p className="body">{p.body}</p>
                <dl className="facts">
                  {p.facts.map((f) => (
                    <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
                  ))}
                </dl>
                <div className="foot">
                  <p>{p.stack}</p>
                  {p.note && <p>{p.note}</p>}
                  {p.link && <a className="go" href={p.link.href}>{p.link.label}</a>}
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="sheet">
          <section id="tools">
            <h2>What I work with, and where I’ve used it</h2>
            <Tools />
          </section>
          <Entries title="Awards" items={awards} />
          <section className="more">
            <h2>Also built</h2>
            <ul>
              {more.map((m) => (
                <li key={m.name}>
                  <a href={m.href}><b>{m.name}</b><span>{m.what}</span><span>{m.year}</span></a>
                </li>
              ))}
            </ul>
          </section>
          <Entries title="Experience" items={experience} />
          <Entries title="Education" items={education} />
          <Entries title="Certifications" items={certifications} />
        </div>

        <section className="end" style={{ "--own": GROUNDS[projects.length + 1] } as CSSProperties} data-scene aria-labelledby="contact-h">
          <div className="panel" id="contact">
            <h2 id="contact-h">Let’s talk</h2>
            <p className="line">Tell me what you’re building, what’s in the way, and when you need it.</p>
            <MessageForm email={person.email} linkedin={person.linkedin} />
            <div className="ways">
              {person.email && <a href={`mailto:${person.email}`}><b>Email</b><span>{person.email}</span></a>}
              <a href={person.linkedin}><b>LinkedIn</b><span>{short(person.linkedin)}</span></a>
              <a href={person.github}><b>GitHub</b><span>{short(person.github)}</span></a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
