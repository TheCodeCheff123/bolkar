import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Brand } from "@/components/Brand";
import { QuestionResults } from "@/components/QuestionResults";
import { getAnswers, MIN_FOR_SUMMARY } from "@/lib/results";
import { survey } from "@/lib/survey";

export const metadata: Metadata = { title: "Results: Bolkar", robots: { index: false } };

export default async function Results() {
  await connection();
  const answers = await getAnswers();
  const people = new Set(answers.map((a) => a.person)).size;
  const langs = new Set(answers.map((a) => a.lang)).size;

  return (
    <main className="results">
      <header className="bar">
        <Brand />
        <Link href="/survey" className="btn">Take the survey</Link>
      </header>
      <section className="resultsTop">
        <h1>{survey.title}</h1>
        {people === 0 ? (
          <p>No answers yet. Share the survey link to start hearing from people.</p>
        ) : (
          <p><b>{people}</b> {people === 1 ? "person" : "people"} answered by voice in <b>{langs}</b> {langs === 1 ? "language" : "languages"}.</p>
        )}
      </section>
      {people > 0 && survey.questions.map((q) => (
        <QuestionResults key={q.id} id={q.id} text={q.text} min={MIN_FOR_SUMMARY} answers={answers.filter((a) => a.questionId === q.id)} />
      ))}
    </main>
  );
}
