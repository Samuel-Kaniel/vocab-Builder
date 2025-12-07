export interface QuizResult {
  id: string;
  date: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  quizId: number;
  answers: { questionId: number; answer: string }[];
}

const QUIZ_HISTORY_KEY = 'quiz_history';
const QUIZ_STATS_KEY = 'quiz_stats';

export const quizStorage = {
  saveQuizResult(result: Omit<QuizResult, 'id' | 'date'>): void {
    const history = this.getQuizHistory();
    const newResult: QuizResult = {
      ...result,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };
    history.unshift(newResult); // Add to beginning
    // Keep only last 50 results
    const limitedHistory = history.slice(0, 50);
    localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(limitedHistory));
    this.updateStats();
  },

  getQuizHistory(): QuizResult[] {
    const stored = localStorage.getItem(QUIZ_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  getQuizStats() {
    const history = this.getQuizHistory();
    if (history.length === 0) {
      return {
        totalQuizzes: 0,
        averageScore: 0,
        bestScore: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        recentQuizzes: [],
      };
    }

    const totalQuizzes = history.length;
    const totalScore = history.reduce((sum, result) => sum + result.score, 0);
    const averageScore = Math.round(totalScore / totalQuizzes);
    const bestScore = Math.max(...history.map(r => r.score));
    const totalQuestions = history.reduce((sum, r) => sum + r.totalQuestions, 0);
    const correctAnswers = history.reduce((sum, r) => sum + r.correctAnswers, 0);
    const recentQuizzes = history.slice(0, 5);

    return {
      totalQuizzes,
      averageScore,
      bestScore,
      totalQuestions,
      correctAnswers,
      recentQuizzes,
    };
  },

  updateStats(): void {
    const stats = this.getQuizStats();
    localStorage.setItem(QUIZ_STATS_KEY, JSON.stringify(stats));
  },

  clearHistory(): void {
    localStorage.removeItem(QUIZ_HISTORY_KEY);
    localStorage.removeItem(QUIZ_STATS_KEY);
  },
};

