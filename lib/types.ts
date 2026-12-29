export type Kind = "main" | "followup";

export type Answer = {
  id: string; // public id, safe to show on the results page
  responseId: string; // private: whoever holds it can replace or delete these answers
  questionId: string;
  kind: Kind;
  lang: string;
  asked: string; // English text of the question that was asked
  original: string;
  english: string;
  followup: string | null; // English follow-up asked after this answer
  mime: string;
  createdAt: string;
};

export type PublicAnswer = Omit<Answer, "responseId" | "mime"> & { person: number };

export type Theme = { label: string; summary: string; answerIds: string[] };
export type Summary = { headline: string; themes: Theme[] };
