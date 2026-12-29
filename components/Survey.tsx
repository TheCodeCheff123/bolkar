"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { languages, type Language } from "@/lib/languages";
import { strings as english, type Strings } from "@/lib/strings";
import { survey } from "@/lib/survey";
import { voice } from "@/lib/voice";
import { Brand } from "./Brand";
import { MAX_SECONDS, useRecorder } from "./useRecorder";
import { VoiceOrb } from "./VoiceOrb";

type Spoken = { text: string; audio: string };
type Step = "language" | "consent" | "question" | "done" | "deleted";
type Problem = "notHeard" | "wentWrong" | "noMic" | "noKey" | "full";

// A moment of silence. Playing it on the first tap lets phones play the questions later.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

class ApiError extends Error {}
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? "failed");
  return body as T;
}
const problemFrom = (e: unknown): Problem => {
  const code = e instanceof ApiError ? e.message : "";
  return code === "not_heard" ? "notHeard" : code === "no_key" ? "noKey" : code === "full" ? "full" : "wentWrong";
};

export function Survey() {
  const [step, setStep] = useState<Step>("language");
  const [lang, setLang] = useState<Language | null>(null);
  const [t, setT] = useState<Strings>(english);
  const [index, setIndex] = useState(0);
  const [prompt, setPrompt] = useState<Spoken | null>(null);
  const [followup, setFollowup] = useState<Spoken | null>(null); // the follow-up being asked now
  const [nextFollowup, setNextFollowup] = useState<Spoken | null>(null); // one waiting for "Next"
  const [heard, setHeard] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const responseId = useRef("");

  const question = survey.questions[index];
  const asking = followup ?? prompt;
  const last = index === survey.questions.length - 1;

  const play = useCallback((audio: string) => {
    const el = player.current;
    if (!el) return;
    el.src = `data:audio/mpeg;base64,${audio}`;
    el.play().catch(() => {}); // if the phone blocks it, the replay button still works
  }, []);
  const hush = () => player.current?.pause();

  const load = useCallback(async (q: string, code: string) => {
    setBusy(true);
    setProblem(null);
    setPrompt(null);
    try {
      const spoken = await api<Spoken>(`/api/speak?q=${q}&lang=${code}`);
      setPrompt(spoken);
      play(spoken.audio);
    } catch (e) {
      setProblem(problemFrom(e));
    } finally {
      setBusy(false);
    }
  }, [play]);

  const recorder = useRecorder(async (clip, seconds) => {
    if (seconds < 0.6) return setProblem("notHeard");
    setBusy(true);
    const form = new FormData();
    form.append("audio", clip);
    form.append("lang", lang!.code);
    form.append("questionId", question.id);
    form.append("responseId", responseId.current);
    form.append("kind", followup ? "followup" : "main");
    try {
      const out = await api<{ original: string; followup: Spoken | null }>("/api/answer", { method: "POST", body: form });
      setHeard(out.original);
      setNextFollowup(out.followup);
    } catch (e) {
      setProblem(problemFrom(e));
    } finally {
      setBusy(false);
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang?.code ?? "en";
  }, [lang]);

  async function choose(l: Language) {
    const el = player.current!;
    el.src = SILENCE;
    el.play().catch(() => {});
    responseId.current = crypto.randomUUID();
    setLang(l);
    setStep("consent");
    setT(english);
    api<Strings>(`/api/strings?lang=${l.code}`).then(setT).catch(() => {}); // English stays if this fails
    await load("consent", l.code);
  }

  function restart() {
    hush();
    setPrompt(null);
    setProblem(null);
    setStep("language");
  }

  async function agree() {
    hush();
    setProblem(null);
    try {
      await recorder.openMic();
    } catch {
      return setProblem("noMic");
    }
    setStep("question");
    await load(survey.questions[0].id, lang!.code);
  }

  async function record() {
    hush();
    setProblem(null);
    setHeard(null);
    setNextFollowup(null);
    try {
      await recorder.start();
    } catch {
      setProblem("noMic");
    }
  }

  async function next() {
    hush();
    setHeard(null);
    setProblem(null);
    if (nextFollowup) {
      setFollowup(nextFollowup);
      setNextFollowup(null);
      return play(nextFollowup.audio);
    }
    setFollowup(null);
    if (last) {
      recorder.closeMic();
      return setStep("done");
    }
    setIndex(index + 1);
    await load(survey.questions[index + 1].id, lang!.code);
  }

  async function removeMine() {
    setBusy(true);
    setProblem(null);
    try {
      await api("/api/response", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ responseId: responseId.current }),
      });
      setStep("deleted");
    } catch (e) {
      setProblem(problemFrom(e));
    } finally {
      setBusy(false);
    }
  }

  const problemText =
    problem === "noKey" ? "This survey is not connected to Sarvam yet. Add SARVAM_API_KEY to .env.local and restart."
    : problem === "full" ? "This survey has all the answers it can take. Thank you."
    : problem ? t[problem] : null;

  const long = (text: string) => (text.length > 75 ? "ask long" : "ask");
  return (
    <main className="survey" data-step={step} data-recording={recorder.recording}>
      <audio
        ref={player} hidden
        onPlaying={() => { voice.speaking = !player.current!.src.startsWith("data:audio/wav"); }}
        onPause={() => { voice.speaking = false; }}
        onEnded={() => { voice.speaking = false; }}
      />
      <VoiceOrb />

      <header className="bar">
        <Brand />
        {step === "language" && <Link href="/results" className="btn quiet">See results</Link>}
        {step === "consent" && <button className="btn quiet" onClick={restart} lang={lang?.code}>{lang?.native}</button>}
        {step === "question" && (
          <span className="dots" role="img" aria-label={`Question ${index + 1} of ${survey.questions.length}`}>
            {survey.questions.map((q, i) => <i key={q.id} data-on={i <= index} />)}
          </span>
        )}
      </header>

      {step === "language" && (
        <section className="pick">
          <h1>{survey.title}</h1>
          <p>{survey.intro}</p>
          <ul>
            {languages.map((l) => (
              <li key={l.code}>
                <button aria-label={`${l.native}, ${l.name}`} onClick={() => choose(l)}>
                  <b lang={l.code}>{l.native}</b>
                  {l.native !== l.name && <small>{l.name}</small>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {step === "consent" && (
        <section className="consent">
          <p>{t === english && lang?.code !== "en-IN" ? prompt?.text ?? t.consent : t.consent}</p>
          <div className="actions">
            <button className="btn large" onClick={agree} disabled={busy && !prompt}>{t.agree}</button>
            {prompt && <button className="btn quiet" onClick={() => play(prompt.audio)}><Speaker />{t.hearAgain}</button>}
          </div>
          {problemText && <p className="problem" role="alert">{problemText}</p>}
        </section>
      )}

      {step === "question" && (
        <>
          <section className="above" aria-live="polite">
            {asking ? (
              <>
                <h1 className={long(asking.text)}>{asking.text}</h1>
                {!recorder.recording && <button className="btn quiet" onClick={() => play(asking.audio)}><Speaker />{t.hearAgain}</button>}
              </>
            ) : !busy && <button className="btn quiet" onClick={() => load(question.id, lang!.code)}>{t.wentWrong}</button>}
          </section>

          {!heard && (
            <button
              className="mic" data-busy={busy} disabled={busy || !asking}
              aria-label={recorder.recording ? t.tapToStop : t.tapToAnswer}
              onClick={recorder.recording ? recorder.stop : record}
            >
              {recorder.recording && (
                <svg className="ring" viewBox="0 0 100 100" aria-hidden>
                  <circle cx="50" cy="50" r="47" pathLength="1" style={{ animationDuration: `${MAX_SECONDS}s` }} />
                </svg>
              )}
              {recorder.recording ? <Stop /> : <Mic />}
            </button>
          )}

          <section className="below" aria-live="polite">
            {heard ? (
              <div className="heard">
                <p>{t.youSaid}</p>
                <blockquote>{heard}</blockquote>
                <div className="actions">
                  <button className="btn large" onClick={next}>{last && !nextFollowup ? t.finish : t.next}</button>
                  <button className="btn quiet" onClick={record}>{t.sayAgain}</button>
                </div>
              </div>
            ) : (
              <>
                {asking && <p className="hint">{recorder.recording ? t.tapToStop : busy ? t.thinking : t.tapToAnswer}</p>}
                {problemText && <p className="problem" role="alert">{problemText}</p>}
              </>
            )}
          </section>
        </>
      )}

      {(step === "done" || step === "deleted") && (
        <>
          <section className="above"><h1 className="ask">{step === "done" ? t.thanks : t.deleted}</h1></section>
          {step === "done" && <span className="mic still"><Tick /></span>}
          <section className="below">
            {step === "done" && <button className="btn quiet" onClick={removeMine} disabled={busy}>{t.deleteMine}</button>}
            {problemText && <p className="problem" role="alert">{problemText}</p>}
          </section>
        </>
      )}
    </main>
  );
}

const Tick = () => <svg className="icon" viewBox="0 0 24 24" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Mic = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden>
    <rect x="8.5" y="2" width="7" height="12.5" rx="3.5" fill="currentColor" />
    <path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const Stop = () => <svg className="icon" viewBox="0 0 24 24" aria-hidden><rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor" /></svg>;
const Speaker = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
    <path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z" fill="currentColor" />
    <path d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
