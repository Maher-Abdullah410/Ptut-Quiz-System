export type UserRole = 'student' | 'faculty';

export type Department = 'Automotive' | 'Civil' | 'Architecture' | 'Fashion Design' | 'IT' | 'Software Engineering';

export const DEPARTMENTS: Department[] = [
  'Automotive',
  'Civil',
  'Architecture',
  'Fashion Design',
  'IT',
  'Software Engineering',
];

export const DEPARTMENT_ICONS: Record<Department, string> = {
  'Automotive': '🚗',
  'Civil': '🏗️',
  'Architecture': '🏛️',
  'Fashion Design': '👗',
  'IT': '💻',
  'Software Engineering': '⚙️',
};

export interface User {
  id: string;
  name: string;
  email: string;
  roll_no: string;
  department: Department;
  role: UserRole;
  password: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

export interface Quiz {
  id: string;
  title: string;
  department: Department;
  description: string;
  questions: Question[];
  timeLimit: number;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

export interface QuizResult {
  id: string;
  user_id: string;
  user_name: string;
  user_roll: string;
  department: Department;
  quiz_id: string;
  quiz_title: string;
  score: number;
  totalQuestions: number;
  timeTaken: number;
  timestamp: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  signup: (data: Omit<User, 'id'>) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}
