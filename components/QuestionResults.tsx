"use client";
import { useCallback, useEffect, useState } from "react";
import { findLanguage } from "@/lib/languages";
import type { PublicAnswer, Summary } from "@/lib/types";

export function QuestionResults({ id, text, answers, min }: { id: string; text: string; answers: PublicAnswer[]; min: number }) {
  const mains = answers.filter((a) => a.kind === "main");
  const enough = mains.length >= min;
  const [summary, setSummary] = useState<Summary | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">(enough ? "loading" : "ready");

  const load = useCallback(() => {
    setState("loading");
    fetch(`/api/results?q=${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error();
        setSummary((await r.json()).summary);
        setState("ready");
      })
      .catch(() => setState("failed"));
  }, [id]);
  useEffect(() => { if (enough) load(); }, [enough, load]);

  const quote = (a: PublicAnswer) => (
    <Quote key={a.id} answer={a} followup={answers.find((f) => f.kind === "followup" && f.person === a.person)} />
  );

  return (
    <section className="q">
      <h2>{text}</h2>
      {state === "loading" && <p className="note">Sorting {mains.length} answers into reasons…</p>}
      {state === "failed" && <p className="note">Could not sort the answers into reasons. <button className="link" onClick={load}>Try again</button></p>}
      {!enough && <p className="note">{mains.length === 0 ? "No answers to this one yet." : `Reasons appear once ${min} people have answered.`}</p>}
      {summary && <p className="headline">{summary.headline}</p>}
      {summary ? (
        <ul className="themes">
          {summary.themes.map((t, i) => {
            const found = mains.filter((a) => t.answerIds.includes(a.id));
            return (
              <li key={t.label + i}>
                <details open={i === 0}>
                  <summary>
                    <span className="themeName">{t.label}</span>
                    <span className="count">{found.length} of {mains.length}</span>
                    <span className="bar-track"><i style={{ width: `${(found.length / mains.length) * 100}%` }} /></span>
                  </summary>
                  <p className="themeText">{t.summary}</p>
                  <ul className="quotes">{found.map(quote)}</ul>
                </details>
              </li>
            );
          })}
        </ul>
      ) : <ul className="quotes">{mains.map(quote)}</ul>}
    </section>
  );
}

function Quote({ answer, followup }: { answer: PublicAnswer; followup?: PublicAnswer }) {
  return (
    <li className="quote">
      <Said a={answer} />
      {followup && <><p className="asked">{followup.asked}</p><Said a={followup} /></>}
      <p className="who">Person {answer.person}, {findLanguage(answer.lang)?.name}</p>
    </li>
  );
}

function Said({ a }: { a: PublicAnswer }) {
  return (
    <div className="said">
      <blockquote>{a.english}</blockquote>
      {a.lang !== "en-IN" && <p className="orig" lang={a.lang}>{a.original}</p>}
      <audio controls preload="none" src={`/api/audio/${a.id}`} aria-label={`Recording: ${a.english}`} />
    </div>
  );
}
