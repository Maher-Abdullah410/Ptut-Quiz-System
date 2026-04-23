import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { User, Department, Quiz, QuizResult } from '../types';
import { fetchQuizzes, createQuiz, removeQuiz } from '../api/quizzes';
import { loginApi, signupApi } from '../api/auth';
import { fetchResults } from '../api/results';

interface AppContextType {
  user: User | null;
  quizzes: Quiz[];
  results: QuizResult[];
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (data: Omit<User, 'id'>) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  addQuiz: (quiz: Quiz) => Promise<boolean>;
  getQuizzesByDepartment: (dept: Department) => Quiz[];
  getResultsByQuiz: (quizId: string) => QuizResult[];
  getResultsByDepartment: (dept: Department) => QuizResult[];
  getUserAttempts: (userId: string) => QuizResult[];
  deleteQuiz: (quizId: string) => Promise<boolean>;
  reloadResults: () => Promise<void>;
  isLoadingQuizzes: boolean;
  quizError: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingQuizzes, setIsLoadingQuizzes] = useState(true);
  const [quizError, setQuizError] = useState('');

  const loadQuizzes = useCallback(async () => {
    setIsLoadingQuizzes(true);
    setQuizError('');
    try {
      const apiQuizzes = await fetchQuizzes();
      setQuizzes(apiQuizzes);
    } catch (_error) {
      setQuizError('Failed to load quizzes from backend.');
      setQuizzes([]);
    } finally {
      setIsLoadingQuizzes(false);
    }
  }, []);

  useEffect(() => {
    void loadQuizzes();
  }, [loadQuizzes]);

  const reloadResults = useCallback(async () => {
    try {
      const apiResults = await fetchResults();
      setResults(apiResults);
    } catch (_error) {
      setResults([]);
    }
  }, []);

  useEffect(() => {
    void reloadResults();
  }, [reloadResults]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const authUser = await loginApi(email, password);
      setUser(authUser);
      await reloadResults();
      return { success: true, message: 'Login successful!' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid email or password.';
      return { success: false, message };
    }
  }, [reloadResults]);

  const signup = useCallback(async (data: Omit<User, 'id'>) => {
    try {
      const authUser = await signupApi(data);
      setUser(authUser);
      await reloadResults();
      return { success: true, message: 'Account created successfully!' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create account.';
      return { success: false, message };
    }
  }, [reloadResults]);

  const logout = useCallback(() => setUser(null), []);

  const addQuiz = useCallback(async (quiz: Quiz) => {
    try {
      await createQuiz(quiz);
      await loadQuizzes();
      await reloadResults();
      return true;
    } catch (_error) {
      return false;
    }
  }, [loadQuizzes, reloadResults]);

  const deleteQuiz = useCallback(async (quizId: string) => {
    try {
      await removeQuiz(quizId);
      await loadQuizzes();
      await reloadResults();
      return true;
    } catch (_error) {
      return false;
    }
  }, [loadQuizzes, reloadResults]);

  const getQuizzesByDepartment = useCallback((dept: Department) => {
    return quizzes.filter(q => q.department === dept);
  }, [quizzes]);

  const getResultsByQuiz = useCallback((quizId: string) => {
    return results.filter(r => r.quiz_id === quizId);
  }, [results]);

  const getResultsByDepartment = useCallback((dept: Department) => {
    return results.filter(r => r.department === dept);
  }, [results]);

  const getUserAttempts = useCallback((userId: string) => {
    return results.filter(r => r.user_id === userId);
  }, [results]);

  return (
    <AppContext.Provider value={{
      user, quizzes, results,
      login, signup, logout,
      isAuthenticated: !!user,
      addQuiz, deleteQuiz, reloadResults,
      isLoadingQuizzes, quizError,
      getQuizzesByDepartment, getResultsByQuiz, getResultsByDepartment, getUserAttempts,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
