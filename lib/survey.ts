// The one survey this app runs. Change the text here to ask something else.
export const survey = {
  title: "Why do children miss school?",
  intro: "Pick your language, listen to three questions, and answer by talking.",
  topic: "why children miss school days, asked to parents",
  questions: [
    { id: "q1", text: "When your child misses school, what is usually the reason?" },
    { id: "q2", text: "What makes it hard to send your child to school every day?" },
    { id: "q3", text: "If the school could change one thing to help your family, what should it change?" },
  ],
} as const;

export function findQuestion(id: unknown) {
  return survey.questions.find((q) => q.id === id);
}
