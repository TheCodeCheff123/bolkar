// The one survey this app runs. Change the text here to ask something else.
export const survey = {
  title: "Why do children miss school?",
  intro: "Three questions about your child and school. Listen, then answer by talking.",
  topic: "why children miss school days, asked to parents",
  questions: [
    { id: "q1", text: "When your child misses school, what is usually the reason?" },
    { id: "q2", text: "What is the hardest part of getting your child to school each day?" },
    { id: "q3", text: "What is one thing the school could change that would help your family?" },
  ],
} as const;

export function findQuestion(id: unknown) {
  return survey.questions.find((q) => q.id === id);
}
