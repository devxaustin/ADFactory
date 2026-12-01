// Shape of a study deck. Every study tool (Python, Spanish, Security+) is one Deck.
// The engine in src/scripts/study.ts reads it, so adding content never means touching code.

export type Topic = { id: string; label: string; weight?: number }; // weight: exam % (optional, shown on the dashboard)

export type Card = { id: string; topic: string; front: string; back: string };

export type Question = {
  id: string;
  topic: string;
  q: string;
  choices: string[];
  answer: number; // index into choices
  explain: string;
};

// Exercise kinds. 'python' runs code in the browser (Pyodide) against tests.
// 'type' asks for a typed answer (Spanish conjugations). 'match' pairs terms with definitions (Security+ PBQ style).
export type PythonExercise = {
  id: string;
  kind: 'python';
  topic: string;
  title: string;
  prompt: string;
  starter: string;
  tests: string; // Python asserts run after the learner's code
  hint?: string;
  solution: string;
};
export type TypeExercise = {
  id: string;
  kind: 'type';
  topic: string;
  title: string;
  prompt: string;
  items: { q: string; a: string[] }[]; // any listed answer counts; compared without accents/case if `loose`
  loose?: boolean;
};
export type MatchExercise = {
  id: string;
  kind: 'match';
  topic: string;
  title: string;
  prompt: string;
  pairs: [string, string][];
};
export type Exercise = PythonExercise | TypeExercise | MatchExercise;

export type Deck = {
  id: string; // also the localStorage key, so keep it stable
  title: string;
  tagline: string;
  topics: Topic[];
  cards: Card[];
  quiz: Question[];
  exercises: Exercise[];
};
