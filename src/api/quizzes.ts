import type { Department, Question, Quiz } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

type QuizRow = {
  id: number;
  title: string;
  description: string | null;
  department: Department;
  time_limit: number;
  created_by: string | null;
  is_active: number;
  question_count: number;
  created_at: string;
};

type QuestionRow = {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
};

const toQuestion = (row: QuestionRow): Question => ({
  id: String(row.id),
  text: row.question_text,
  options: [row.option_a, row.option_b, row.option_c, row.option_d],
  correctAnswer: 0
});

const toQuiz = (row: QuizRow, questions: Question[]): Quiz => ({
  id: String(row.id),
  title: row.title,
  department: row.department,
  description: row.description || "",
  questions,
  timeLimit: row.time_limit || 15,
  createdBy: row.created_by || "system",
  createdAt: row.created_at,
  isActive: row.is_active !== 0
});

export async function fetchQuizzes(): Promise<Quiz[]> {
  const response = await fetch(`${API_BASE_URL}/quizzes`);
  if (!response.ok) {
    throw new Error("Failed to fetch quizzes");
  }

  const quizRows = (await response.json()) as QuizRow[];
  const quizzes = await Promise.all(
    quizRows.map(async (quizRow) => {
      const questionResponse = await fetch(`${API_BASE_URL}/quizzes/${quizRow.id}/questions`);
      if (!questionResponse.ok) {
        throw new Error(`Failed to fetch questions for quiz ${quizRow.id}`);
      }
      const questionRows = (await questionResponse.json()) as QuestionRow[];
      return toQuiz(quizRow, questionRows.map(toQuestion));
    })
  );

  return quizzes;
}

export async function createQuiz(quiz: Quiz): Promise<void> {
  const payload = {
    title: quiz.title,
    description: quiz.description,
    department: quiz.department,
    timeLimit: quiz.timeLimit,
    createdBy: quiz.createdBy,
    isActive: quiz.isActive,
    questionCount: Math.min(quiz.questions.length, 10),
    questions: quiz.questions.map((question) => ({
      text: question.text,
      options: question.options,
      correctAnswer: question.correctAnswer
    }))
  };

  const response = await fetch(`${API_BASE_URL}/quizzes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to create quiz");
  }
}

export type StartedAttempt = {
  attemptId: string;
  quiz: {
    id: string;
    title: string;
    description: string;
    department: Department;
    timeLimit: number;
  };
  questions: Array<{ id: string; text: string; options: string[] }>;
};

export type AttemptSubmission = {
  score: number;
  totalQuestions: number;
  review: Array<{
    questionId: string;
    text: string;
    options: string[];
    selectedOption: "A" | "B" | "C" | "D" | null;
    correctOption: "A" | "B" | "C" | "D";
    isCorrect: boolean;
  }>;
};

export async function startQuizAttempt(quizId: string, userId: string): Promise<StartedAttempt> {
  const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId })
  });

  if (!response.ok) {
    throw new Error("Failed to start quiz attempt");
  }

  return (await response.json()) as StartedAttempt;
}

export async function submitQuizAttempt(
  quizId: string,
  attemptId: string,
  answers: Record<string, number>,
  timeTaken: number
): Promise<AttemptSubmission> {
  const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ attemptId, answers, timeTaken })
  });

  if (!response.ok) {
    throw new Error("Failed to submit quiz attempt");
  }

  return (await response.json()) as AttemptSubmission;
}

export async function removeQuiz(quizId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw new Error("Failed to delete quiz");
  }
}
