import type { QuizResult } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

type ResultRow = {
  id: number;
  user_id: string;
  user_name: string;
  user_roll: string;
  department: QuizResult["department"];
  quiz_id: string;
  quiz_title: string;
  score: number;
  totalQuestions: number;
  timeTaken: number;
  timestamp: string;
};

export type WrongAnswerRow = {
  attempt_id: number;
  user_name: string;
  user_roll: string;
  department: string;
  quiz_title: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  selected_option: "A" | "B" | "C" | "D" | null;
  correct_option: "A" | "B" | "C" | "D";
  submitted_at: string;
};

export async function fetchResults(params?: { department?: string; userId?: string }): Promise<QuizResult[]> {
  const query = new URLSearchParams();
  if (params?.department) query.set("department", params.department);
  if (params?.userId) query.set("userId", params.userId);
  const suffix = query.toString() ? `?${query}` : "";

  const response = await fetch(`${API_BASE_URL}/results${suffix}`);
  if (!response.ok) {
    throw new Error("Failed to load results.");
  }

  const rows = (await response.json()) as ResultRow[];
  return rows.map((row) => ({
    id: String(row.id),
    user_id: row.user_id,
    user_name: row.user_name,
    user_roll: row.user_roll,
    department: row.department,
    quiz_id: String(row.quiz_id),
    quiz_title: row.quiz_title,
    score: row.score,
    totalQuestions: row.totalQuestions,
    timeTaken: row.timeTaken,
    timestamp: row.timestamp
  }));
}

export async function fetchWrongAnswers(): Promise<WrongAnswerRow[]> {
  const response = await fetch(`${API_BASE_URL}/results/wrong-answers`);
  if (!response.ok) {
    throw new Error("Failed to load wrong answer analytics.");
  }
  return (await response.json()) as WrongAnswerRow[];
}
