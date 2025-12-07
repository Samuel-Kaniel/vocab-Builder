export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  languageLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
}

export interface AuthResponse {
  token: string;
  username: string;
  email?: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

export interface WordResponse {
  id?: number;
  word: string;
  definition: string;
  example?: string;
  partOfSpeech?: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface QuizResponse {
  id: number;
  questions: QuizQuestion[];
}

