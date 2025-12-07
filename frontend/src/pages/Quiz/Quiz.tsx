import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizService } from '../../services/api';
import { authService } from '../../services/api';
import { quizStorage } from '../../utils/quizStorage';
import type { QuizResponse, QuizQuestion, ApiError } from '../../types';
import Button from '../../components/Button/Button';
import './Quiz.css';

const Quiz: React.FC = () => {
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [questionId: number]: string }>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [score, setScore] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadQuiz();
  }, [navigate]);

  const loadQuiz = async () => {
    setLoading(true);
    setError('');
    try {
      const quizData = await quizService.startQuiz();
      setQuiz(quizData);
    } catch (err: any) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmit = async () => {
    if (!quiz) return;

    const allAnswered = quiz.questions.every((q) => selectedAnswers[q.id]);
    if (!allAnswered) {
      setError('Please answer all questions before submitting');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const answers = quiz.questions.map((q) => ({
        questionId: q.id,
        answer: selectedAnswers[q.id],
      }));

      const result = await quizService.submitQuiz(quiz.id, answers);
      const finalScore = result.score || 0;
      setScore(finalScore);
      setShowResults(true);
      
      // Save quiz result to localStorage for dashboard
      quizStorage.saveQuizResult({
        score: finalScore,
        correctAnswers: result.correctAnswers || 0,
        totalQuestions: result.totalQuestions || quiz.questions.length,
        quizId: quiz.id,
        answers: answers,
      });
    } catch (err: any) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setQuiz(null);
    setSelectedAnswers({});
    setScore(null);
    setShowResults(false);
    setError('');
    loadQuiz();
  };

  if (loading) {
    return (
      <div className="quiz-container">
        <div className="quiz-loading">
          <p>Loading quiz questions...</p>
        </div>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="quiz-container">
        <div className="quiz-error">
          <p>{error}</p>
          <Button onClick={loadQuiz} variant="primary">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return null;
  }

  if (showResults && score !== null) {
    const correctAnswers = quiz.questions.filter(
      (q) => selectedAnswers[q.id] === q.correctAnswer
    ).length;

    return (
      <div className="quiz-container">
        <div className="quiz-results">
          <h2>Quiz Results</h2>
          <div className="score-display">
            <div className="score-circle">
              <span className="score-number">{score}%</span>
            </div>
            <p className="score-text">
              You got {correctAnswers} out of {quiz.questions.length} questions correct!
            </p>
          </div>
          <div className="results-actions">
            <Button onClick={() => navigate('/dashboard')} variant="primary">
              View Dashboard
            </Button>
            <Button onClick={handleRestart} variant="outline">
              Take Another Quiz
            </Button>
            <Button onClick={() => navigate('/')} variant="outline">
              Go Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const allAnswered = quiz.questions.every((q) => selectedAnswers[q.id]);

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h1>Vocabulary Quiz</h1>
        <p>Answer all 10 questions to test your knowledge</p>
      </div>

      {error && <div className="quiz-error-message">{error}</div>}

      <div className="quiz-questions">
        {quiz.questions.map((question: QuizQuestion, index: number) => (
          <div key={question.id} className="question-card">
            <div className="question-header">
              <span className="question-number">Question {index + 1}</span>
            </div>
            <p className="question-text">{question.question}</p>
            <div className="options">
              {question.options.map((option, optIndex) => {
                const optionLabel = String.fromCharCode(65 + optIndex); // A, B, C, D
                const isSelected = selectedAnswers[question.id] === option;
                return (
                  <button
                    key={optIndex}
                    className={`option-button ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleAnswerSelect(question.id, option)}
                  >
                    <span className="option-label">{optionLabel}.</span>
                    <span className="option-text">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="quiz-footer">
        <Button
          onClick={handleSubmit}
          variant="primary"
          fullWidth
          disabled={!allAnswered || submitting}
          loading={submitting}
        >
          Submit Quiz
        </Button>
      </div>
    </div>
  );
};

export default Quiz;

