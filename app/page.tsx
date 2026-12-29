import type { Viewport } from "next";
import Link from "next/link";
import { VoiceOrb } from "@/components/VoiceOrb";
import { languages } from "@/lib/languages";
import "./landing.css";

export const viewport: Viewport = { themeColor: "#02040f" };

const parts = [
  ["Mayura", "puts every question into the person’s language"],
  ["Bulbul", "reads it aloud, with a voice made for that language"],
  ["Saaras", "writes down the answer and translates it to English"],
  ["Prism", "decides if an answer is too vague"],
  ["Sarvam 105B", "writes the follow-up and sorts answers into reasons"],
];

// Heights for the small drawn sound waves.
const wave = [5, 9, 15, 22, 14, 26, 18, 9, 20, 28, 16, 10, 23, 13, 19, 8, 14, 6];
const Wave = () => (
  <svg className="wave" viewBox={`0 0 ${wave.length * 6} 30`} aria-hidden>
    {wave.map((v, i) => <rect key={i} x={i * 6} y={15 - v / 2} width="3" height={v} rx="1.5" />)}
  </svg>
);

export default function Landing() {
  return (
    <div className="lp">
      <header className="lpNav">
        <Link href="/" className="lpBrand"><Wave />Bolkar</Link>
        <nav>
          <Link href="/results" className="lpBtn quiet">Results</Link>
          <Link href="/survey" className="lpBtn">Try it</Link>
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

        <p className="statement">
          A form leaves out everyone who finds <em>reading or typing</em> hard. Often, they are the people you most need to <em>hear from</em>.
        </p>

        <section className="bento">
          <article className="panel talk">
            <h2>One gentle “why” gets the real answer</h2>
            <ol>
              <li className="ask"><p lang="hi">जब आपका बच्चा स्कूल नहीं जाता, तो अक्सर क्या वजह होती है?</p><p>When your child misses school, what is usually the reason?</p></li>
              <li><p lang="hi">बस की दिक्कत है।</p><p>There’s a problem with the bus.</p></li>
              <li className="ask"><p lang="hi">बस में क्या दिक्कत होती है?</p><p>What goes wrong with the bus?</p></li>
              <li><p lang="hi">बारिश में बस आती ही नहीं।</p><p>When it rains, the bus just doesn’t come.</p></li>
            </ol>
            <p className="fine">An example conversation.</p>
          </article>
          <article className="panel langsPanel">
            <p className="eleven">{languages.length}</p>
            <h2>languages, each with its own voice</h2>
            <p className="names">{languages.map((l) => <span key={l.code} lang={l.code}>{l.native}</span>)}</p>
          </article>
          <article className="panel">
            <h2>People stay in charge of their voice</h2>
            <p>The recording notice is read aloud before anything starts, and anyone can delete their answers at the end.</p>
          </article>
        </section>

        <section className="built">
          <h2>Built on Sarvam, from the first word to the last</h2>
          <dl>{parts.map(([name, job]) => <div key={name}><dt>{name}</dt><dd>{job}</dd></div>)}</dl>
        </section>

        <section className="end">
          <h2>Say it out loud</h2>
          <p>Three questions, answered by voice.</p>
          <Link href="/survey" className="lpBtn large">Start the survey</Link>
        </section>
      </main>
    </div>
  );
}
