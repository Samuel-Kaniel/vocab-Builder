import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizStorage } from '../../utils/quizStorage';
import type { QuizResult } from '../../utils/quizStorage';
import Button from '../../components/Button/Button';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'User';
  const [stats, setStats] = useState(quizStorage.getQuizStats());
  const [history, setHistory] = useState<QuizResult[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const quizStats = quizStorage.getQuizStats();
    const quizHistory = quizStorage.getQuizHistory();
    setStats(quizStats);
    setHistory(quizHistory);
  };

  const handleStartQuiz = () => {
    navigate('/quiz');
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all quiz history? This action cannot be undone.')) {
      quizStorage.clearHistory();
      loadDashboardData();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#27ae60';
    if (score >= 60) return '#f39c12';
    return '#e74c3c';
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {username}!</h1>
          <p className="dashboard-subtitle">Track your vocabulary learning progress</p>
        </div>
        <Button onClick={handleStartQuiz} variant="primary">
          Start New Quiz
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Quizzes</h3>
            <p className="stat-value">{stats.totalQuizzes}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>Average Score</h3>
            <p className="stat-value">{stats.averageScore}%</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h3>Best Score</h3>
            <p className="stat-value" style={{ color: getScoreColor(stats.bestScore) }}>
              {stats.bestScore}%
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Total Correct</h3>
            <p className="stat-value">
              {stats.correctAnswers} / {stats.totalQuestions}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Quiz Results */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>Recent Quiz Results</h2>
          {history.length > 0 && (
            <button onClick={handleClearHistory} className="clear-btn">
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No quiz results yet</h3>
            <p>Take your first quiz to see your results here!</p>
            <Button onClick={handleStartQuiz} variant="primary">
              Start Your First Quiz
            </Button>
          </div>
        ) : (
          <div className="quiz-results-list">
            {history.map((result) => (
              <div key={result.id} className="quiz-result-card">
                <div className="result-header">
                  <div className="result-date">
                    <span className="date-icon">📅</span>
                    {formatDate(result.date)}
                  </div>
                  <div
                    className="result-score"
                    style={{ color: getScoreColor(result.score) }}
                  >
                    {result.score}%
                  </div>
                </div>
                <div className="result-details">
                  <div className="result-stat">
                    <span className="stat-label">Correct Answers:</span>
                    <span className="stat-value-small">
                      {result.correctAnswers} / {result.totalQuestions}
                    </span>
                  </div>
                  <div className="result-bar">
                    <div
                      className="result-bar-fill"
                      style={{
                        width: `${result.score}%`,
                        backgroundColor: getScoreColor(result.score),
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button onClick={() => navigate('/')} className="action-card">
            <span className="action-icon">🔤</span>
            <h3>Generate Word</h3>
            <p>Learn a new random word</p>
          </button>
          <button onClick={handleStartQuiz} className="action-card">
            <span className="action-icon">📝</span>
            <h3>Take Quiz</h3>
            <p>Test your vocabulary knowledge</p>
          </button>
          <button onClick={() => navigate('/about')} className="action-card">
            <span className="action-icon">ℹ️</span>
            <h3>About Us</h3>
            <p>Learn more about Vocab Builder</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

