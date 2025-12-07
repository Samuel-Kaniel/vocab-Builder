import axios from 'axios';
import { Capacitor } from '@capacitor/core';
import type { LoginRequest, RegisterRequest, AuthResponse, ApiError, WordResponse, QuizResponse, QuizQuestion } from '../types';

// For mobile apps, use the environment variable or default to a server URL
// For development on mobile, you'll need to use your computer's IP address instead of localhost
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // For mobile, use a server URL (update this to your backend server)
  if (Capacitor.isNativePlatform()) {
    return 'https://your-backend-server.com/api'; // Update this to your production API
  }
  
  // For web development
  return 'http://localhost:4327/api';
};

const API_BASE_URL = getApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Mock data for standalone frontend
const MOCK_WORDS: WordResponse[] = [
  {
    word: 'Serendipity',
    definition: 'The occurrence and development of events by chance in a happy or beneficial way.',
    example: 'A fortunate stroke of serendipity brought the two old friends together.',
    partOfSpeech: 'noun'
  },
  {
    word: 'Ephemeral',
    definition: 'Lasting for a very short time.',
    example: 'The ephemeral beauty of cherry blossoms captivates visitors each spring.',
    partOfSpeech: 'adjective'
  },
  {
    word: 'Eloquent',
    definition: 'Fluent or persuasive in speaking or writing.',
    example: 'Her eloquent speech moved the entire audience to tears.',
    partOfSpeech: 'adjective'
  },
  {
    word: 'Resilient',
    definition: 'Able to withstand or recover quickly from difficult conditions.',
    example: 'The resilient community rebuilt after the natural disaster.',
    partOfSpeech: 'adjective'
  },
  {
    word: 'Meticulous',
    definition: 'Showing great attention to detail; very careful and precise.',
    example: 'She was meticulous in her research, checking every source twice.',
    partOfSpeech: 'adjective'
  },
  {
    word: 'Ubiquitous',
    definition: 'Present, appearing, or found everywhere.',
    example: 'Smartphones have become ubiquitous in modern society.',
    partOfSpeech: 'adjective'
  },
  {
    word: 'Pragmatic',
    definition: 'Dealing with things sensibly and realistically.',
    example: 'His pragmatic approach to problem-solving earned him respect.',
    partOfSpeech: 'adjective'
  },
  {
    word: 'Ambiguous',
    definition: 'Having more than one possible meaning; unclear.',
    example: 'The ambiguous statement left room for interpretation.',
    partOfSpeech: 'adjective'
  }
];

const MOCK_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Professional entertainment consisting of jokes and satirical sketches, intended to make an audience laugh.',
    options: ['Comedy', 'Farce', 'Smart', 'Drama'],
    correctAnswer: 'Comedy'
  },
  {
    id: 2,
    question: 'A feeling of deep admiration for someone or something elicited by their abilities, qualities, or achievements.',
    options: ['Respect', 'Love', 'Hate', 'Fear'],
    correctAnswer: 'Respect'
  },
  {
    id: 3,
    question: 'The ability to understand and share the feelings of another.',
    options: ['Sympathy', 'Empathy', 'Apathy', 'Compassion'],
    correctAnswer: 'Empathy'
  },
  {
    id: 4,
    question: 'A person who is excessively fond of or addicted to something.',
    options: ['Enthusiast', 'Fanatic', 'Expert', 'Novice'],
    correctAnswer: 'Fanatic'
  },
  {
    id: 5,
    question: 'The quality of being honest and having strong moral principles.',
    options: ['Integrity', 'Dishonesty', 'Courage', 'Wisdom'],
    correctAnswer: 'Integrity'
  },
  {
    id: 6,
    question: 'A person who is learning a trade from a skilled employer.',
    options: ['Master', 'Apprentice', 'Teacher', 'Student'],
    correctAnswer: 'Apprentice'
  },
  {
    id: 7,
    question: 'Extremely unpleasant or repulsive.',
    options: ['Beautiful', 'Revolting', 'Attractive', 'Charming'],
    correctAnswer: 'Revolting'
  },
  {
    id: 8,
    question: 'A person who is excessively concerned with minor details and rules.',
    options: ['Pedant', 'Genius', 'Fool', 'Hero'],
    correctAnswer: 'Pedant'
  },
  {
    id: 9,
    question: 'The state of being calm, peaceful, and untroubled.',
    options: ['Chaos', 'Serenity', 'Anger', 'Confusion'],
    correctAnswer: 'Serenity'
  },
  {
    id: 10,
    question: 'A person who acts as a link between people in order to try to bring about an agreement.',
    options: ['Mediator', 'Judge', 'Lawyer', 'Witness'],
    correctAnswer: 'Mediator'
  }
];

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    // Mock login for standalone frontend
    if (credentials.username === 'admin' && credentials.password === 'admin') {
      const mockToken = 'mock-jwt-token-' + Date.now();
      localStorage.setItem('token', mockToken);
      localStorage.setItem('username', credentials.username);
      return {
        token: mockToken,
        username: credentials.username,
      };
    }

    // Try real API if credentials don't match mock
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('username', response.data.username);
      }
      return response.data;
    } catch (error: any) {
      throw {
        message: error.response?.data?.message || 'Login failed. Please check your credentials.',
        status: error.response?.status,
      } as ApiError;
    }
  },

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', userData);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('username', response.data.username);
      }
      return response.data;
    } catch (error: any) {
      throw {
        message: error.response?.data?.message || 'Registration failed. Please try again.',
        status: error.response?.status,
      } as ApiError;
    }
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },
};

export const wordService = {
  async getRandomWord(): Promise<WordResponse> {
    // Mock word generation for standalone frontend
    const randomWord = MOCK_WORDS[Math.floor(Math.random() * MOCK_WORDS.length)];
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Try real API if available, otherwise return mock
    try {
      const response = await apiClient.get<WordResponse[]>('/words/recommended?count=1', {
        timeout: 2000, // Short timeout to fail fast if backend is down
      });
      if (response.data && response.data.length > 0) {
        return response.data[0];
      }
    } catch (error: any) {
      // Backend not available, return mock data
      return randomWord;
    }
    
    return randomWord;
  },

  async getWordDefinition(word: string): Promise<WordResponse> {
    try {
      const response = await apiClient.get<WordResponse>(`/dictionary/define?word=${encodeURIComponent(word)}`);
      return response.data;
    } catch (error: any) {
      throw {
        message: error.response?.data?.message || 'Failed to fetch word definition.',
        status: error.response?.status,
      } as ApiError;
    }
  },
};

export const quizService = {
  async startQuiz(): Promise<QuizResponse> {
    // Mock quiz for standalone frontend
    const mockQuiz: QuizResponse = {
      id: Date.now(),
      questions: MOCK_QUIZ_QUESTIONS,
    };
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Try real API if available, otherwise return mock
    try {
      const response = await apiClient.post<QuizResponse>('/quiz/start', {}, {
        timeout: 2000, // Short timeout to fail fast if backend is down
      });
      return response.data;
    } catch (error: any) {
      // Backend not available, return mock data
      return mockQuiz;
    }
  },

  async submitQuiz(quizId: number, answers: { questionId: number; answer: string }[]): Promise<any> {
    // Mock quiz submission for standalone frontend
    // Calculate score based on mock questions
    let correctCount = 0;
    const questionMap = new Map(MOCK_QUIZ_QUESTIONS.map(q => [q.id, q]));
    
    answers.forEach(answer => {
      const question = questionMap.get(answer.questionId);
      if (question && question.correctAnswer === answer.answer) {
        correctCount++;
      }
    });
    
    const totalQuestions = MOCK_QUIZ_QUESTIONS.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Try real API if available, otherwise return mock
    try {
      const response = await apiClient.post(`/quiz/${quizId}/submit`, {
        answers: answers.map(a => ({
          questionId: a.questionId,
          selectedAnswer: a.answer,
        })),
      }, {
        timeout: 2000,
      });
      return response.data;
    } catch (error: any) {
      // Backend not available, return mock score
      return { score, correctAnswers: correctCount, totalQuestions };
    }
  },
};

export default apiClient;

