import { Fragment } from "react";
import Link from "next/link";
import { Art } from "@/components/Art";
import { Brand, Wave } from "@/components/Brand";
import { ScrollMotion } from "@/components/ScrollMotion";
import { VoiceOrb } from "@/components/VoiceOrb";
import { languages } from "@/lib/languages";
import "./landing.css";

const parts = [
  ["Mayura", "puts every question into the person’s language"],
  ["Bulbul", "reads it aloud, with a voice made for that language"],
  ["Saaras", "writes down the answer and translates it to English"],
  ["Prism", "decides if an answer is too vague"],
  ["Sarvam 105B", "writes the follow-up and sorts answers into reasons"],
];

const answering: [string, string][] = [
  ["Open the link and pick a language", "It works in a phone’s browser. There is no app and no account."],
  ["Listen to the question", "It is read out loud, and can be played again as often as needed."],
  ["Tap once and talk", "Each answer can be up to 28 seconds. If it is vague, Bolkar asks one short follow-up."],
  ["Check it, then move on", "Bolkar shows what it heard. If that’s wrong, say it again."],
];
const asking: [string, string][] = [
  ["Write your questions once, in English", "Bolkar translates them and reads them out in every language."],
  ["Share one link", "Send it on WhatsApp, or hand someone your phone."],
  ["Read the answers in English", "Each one sits beside the person’s original words and their recording."],
  ["See the reasons, counted", "Once three people have answered, similar answers are grouped together."],
];
const uses: [string, string][] = [
  ["Schools", "What makes it hard to get your child here every day?"],
  ["Clinics", "What stopped you from coming back for your second visit?"],
  ["Village councils", "When the water stops, what does your family do?"],
  ["Employers", "What would make your work safer?"],
  ["Shops and markets", "What did you come for that we didn’t have?"],
];
const faq = [
  ["Does the person need to read?", "They need to choose their language and tap the microphone. The recording notice and every question are read aloud."],
  ["Who can hear the recordings?", "Anyone with the results link, so the survey asks people not to say names. Recordings are sent to Sarvam AI to be understood, and kept in Bolkar’s database until they are deleted."],
  ["Can someone change their mind?", "Yes. They can record any answer again before moving on, and delete all of their answers on the last screen."],
  ["What if the translation is wrong?", "Results always keep the original words and the recording next to the English, so someone who speaks the language can check."],
  ["Can I ask my own questions?", "This version runs one survey, about why children miss school. The code is open, and the questions are in one short file you can change."],
];

// One span per word, so a heading can arrive word by word. Spaces stay outside the spans for copying and screen readers.
const Words = ({ children }: { children: string }) => <>{children.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="w">{w}</span></Fragment>)}</>;

const statement = "A form leaves out everyone who finds *reading or typing* hard. Often, they are the people you most need to *hear from*.".split("*");
let count = 0;
const statementWords = statement.map((part, i) => part.split(" ").map((w) => ({ w, i: w ? count++ : count, lit: i % 2 === 1 })));

export default function Landing() {
  return (
    <div className="lp">
      <header className="lpNav">
        <Brand />
        <nav>
          <a href="#how" className="btn quiet hideSmall">How it works</a>
          <Link href="/results" className="btn quiet">Results</Link>
          <Link href="/survey" className="btn">Try it</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <h1>Surveys people answer by talking</h1>
          <p>Bolkar asks each question out loud in the person’s own language, listens, and asks why. No typing. No reading needed.</p>

          <div className="stage">
            <VoiceOrb />
            <svg className="wires" viewBox="0 0 1080 460" aria-hidden>
              <path d="M290 105h17a30 30 0 0 1 30 30v65a30 30 0 0 0 30 30h14" />
              <path d="M290 355h17a30 30 0 0 0 30-30v-65a30 30 0 0 1 30-30h14" />
              <path d="M790 105h-17a30 30 0 0 0-30 30v65a30 30 0 0 1-30 30h-14" />
              <path d="M790 355h-17a30 30 0 0 1-30-30v-65a30 30 0 0 0-30-30h-14" />
              {[[290, 105], [290, 355], [790, 105], [790, 355]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}
            </svg>
            <Link href="/survey" className="orbMic">
              <svg viewBox="0 0 24 24" aria-hidden>
                <rect x="8.5" y="2" width="7" height="12.5" rx="3.5" fill="currentColor" />
                <path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span>Tap to start</span>
            </Link>

            <div className="node a">
              <h2>Speaks their language</h2>
              <div className="chips" aria-hidden>{languages.slice(0, 6).map((l) => <span key={l.code}>{l.native}</span>)}</div>
            </div>
            <div className="node b">
              <h2>Asks out loud</h2>
              <p className="bubble"><Wave />What is usually the reason?</p>
            </div>
            <div className="node c">
              <h2>Follows up</h2>
              <p className="bubble">“There’s a problem with the bus.”</p>
              <p className="bubble bright">What goes wrong with it?</p>
            </div>
            <div className="node d">
              <h2>Finds the reasons <small>Example</small></h2>
              <ul className="mini">
                <li><span>Bus</span><i style={{ width: "82%" }} /></li>
                <li><span>Illness</span><i style={{ width: "54%" }} /></li>
                <li><span>Fees</span><i style={{ width: "33%" }} /></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="gap">
          <p className="statement" data-progress="start 0.92, end 0.5" style={{ "--n": count } as React.CSSProperties}>
            {statementWords.map((part, k) => {
              const words = part.map(({ w, i }, j) => <Fragment key={j}>{j > 0 && " "}{w && <span style={{ "--i": i } as React.CSSProperties}>{w}</span>}</Fragment>);
              return k % 2 ? <em key={k}>{words}</em> : <Fragment key={k}>{words}</Fragment>;
            })}
          </p>
        </section>

        <section className="how" id="how">
          <div className="track" data-steps={answering.length} data-step="0">
            <div className="pin">
              <h2><Words>How it works</Words></h2>
              <h3>If you’re answering</h3>
              <ol>{answering.map(([what, more]) => <li key={what}><b>{what}</b><p>{more}</p></li>)}</ol>
              <Art name="mic" drift={0} />
            </div>
          </div>
          <h3 className="asking" data-rise>If you’re asking</h3>
          <ol className="deck">{asking.map(([what, more], i) => (
            <li key={what} style={{ "--i": i } as React.CSSProperties}><b>{what}</b><p>{more}</p></li>
          ))}</ol>
        </section>

        <section className="ribbon" data-progress="start end, end start" aria-label="Languages">
          {[languages.slice(0, 6), languages.slice(6)].map((row, r) => (
            <div key={r}>{[0, 1, 2, 3].map((copy) => (
              <ul key={copy} aria-hidden={copy > 0}>{row.map((l) => <li key={l.code} lang={l.code}>{l.native}</li>)}</ul>
            ))}</div>
          ))}
        </section>

        <section className="bento">
          <article className="panel talk">
            <h2><Words>One gentle “why” gets the real answer</Words></h2>
            <ol data-rise="each">
              <li className="asks"><p lang="hi">जब आपका बच्चा स्कूल नहीं जाता, तो अक्सर क्या वजह होती है?</p><p>When your child misses school, what is usually the reason?</p></li>
              <li><p lang="hi">बस की दिक्कत है।</p><p>There’s a problem with the bus.</p></li>
              <li className="asks"><p lang="hi">बस में क्या दिक्कत होती है?</p><p>What goes wrong with the bus?</p></li>
              <li><p lang="hi">बारिश में बस आती ही नहीं।</p><p>When it rains, the bus just doesn’t come.</p></li>
            </ol>
            <p className="fine">An example conversation.</p>
          </article>
          <article className="panel langsPanel" data-rise>
            <div><p className="eleven">{languages.length}</p><h2>languages, each with its own voice</h2></div>
            <Art name="letters" drift={16} />
          </article>
          <article className="panel charge" data-rise>
            <h2>People stay in charge of their voice</h2>
            <p>The recording notice is read aloud before anything starts, and anyone can delete their answers at the end.</p>
          </article>
        </section>

        <section className="sample">
          <div>
            <h2><Words>Hours of talking, down to a few clear reasons</Words></h2>
            <p className="intro" data-rise>Bolkar sorts the answers and counts them. Open any reason to read and hear the people behind it.</p>
            <Link href="/results" className="btn quiet">See the live results</Link>
          </div>
          <div className="report" data-rise>
            <p className="fine">Example result</p>
            <p className="finding">The bus is the most common reason children miss school.</p>
            <ul data-grow>
              {[["The bus doesn’t come", 9], ["Illness at home", 6], ["Fees and supplies", 4]].map(([name, n]) => (
                <li key={name}><span>{name}</span><span>{n} of 19</span><i style={{ width: `${(Number(n) / 19) * 100}%` }} /></li>
              ))}
            </ul>
            <blockquote>
              <p>When it rains, the bus just doesn’t come.</p>
              <p lang="hi">बारिश में बस आती ही नहीं।</p>
            </blockquote>
          </div>
        </section>

        <section className="uses">
          <h2><Words>For anyone who needs an honest answer</Words></h2>
          <p className="intro" data-rise>Our demo asks parents about school. The same idea works wherever a form gets in the way.</p>
          <ul>{uses.map(([who, q]) => <li key={who} data-rise><span>{who}</span><p>{q}</p></li>)}</ul>
        </section>

        <section className="built">
          <h2><Words>Built on Sarvam, from the first word to the last</Words></h2>
          <dl data-progress="start 0.75, end 0.6">{parts.map(([name, job]) => <div key={name} data-rise><dt>{name}</dt><dd>{job}</dd></div>)}</dl>
        </section>

        <section className="faq" id="questions">
          <h2><Words>Common questions</Words></h2>
          <div>{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section className="end" data-progress="start end, start 0.4">
          <Art name="logo" drift={0} />
          <h2><Words>Say it out loud</Words></h2>
          <p>Three questions, answered by voice.</p>
          <Link href="/survey" className="btn large">Start the survey</Link>
        </section>
      </main>

      <ScrollMotion />
      <footer className="foot">
        <div className="footTop">
          <div>
            <Brand />
            <p>A survey people answer by talking, in {languages.length} languages.</p>
          </div>
          <nav aria-label="Footer">
            <a href="#how">How it works</a>
            <a href="#questions">Common questions</a>
            <Link href="/survey">Take the survey</Link>
            <Link href="/results">See the results</Link>
            <a href="https://github.com/TheCodeCheff123/bolkar">Code on GitHub</a>
          </nav>
        </div>
        <p className="footWord" lang="hi" aria-hidden>बोलकर</p>
        <div className="footEnd">
          <p><span lang="hi">बोलकर</span> (bolkar) is Hindi for “by speaking”.</p>
          <p>Made for the Sarvam Year-End Hackathon 2026.</p>
        </div>
      </footer>
    </div>
  );
}
