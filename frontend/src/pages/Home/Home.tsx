import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import Button from '../../components/Button/Button';
import WordCarousel from '../../components/WordCarousel/WordCarousel';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleQuizClick = () => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
    } else {
      navigate('/quiz');
    }
  };

  const features = [
    {
      icon: '📚',
      title: 'Extensive Vocabulary',
      description: 'Access thousands of words with definitions, examples, and usage contexts',
    },
    {
      icon: '🎯',
      title: 'Interactive Quizzes',
      description: 'Test your knowledge with engaging multiple-choice questions',
    },
    {
      icon: '📊',
      title: 'Progress Tracking',
      description: 'Monitor your learning journey with detailed statistics and analytics',
    },
    {
      icon: '🚀',
      title: 'Personalized Learning',
      description: 'Get word recommendations tailored to your language level',
    },
  ];

  return (
    <div className="home-container">
      {/* Word Carousel Section - Moved to Top */}
      <section className="word-section word-section-top">
        <div className="word-generator-card">
          <div className="card-header">
            <div className="card-icon-wrapper">
              <span className="card-icon-large">🔤</span>
            </div>
            <div>
              <h2>Discover New Words</h2>
              <p>Browse through our collection of words and expand your vocabulary</p>
            </div>
          </div>
          
          <div className="word-generator-content">
            <WordCarousel />
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span>✨ Master English Vocabulary</span>
          </div>
          <h1 className="hero-title">
            Expand Your <span className="gradient-text">Vocabulary</span>
            <br />One Word at a Time
          </h1>
          <p className="hero-description">
            Discover new words, test your knowledge, and track your progress with our comprehensive vocabulary learning platform.
          </p>
          <div className="hero-actions">
            {authService.isAuthenticated() ? (
              <Button onClick={handleQuizClick} variant="primary">
                Take Quiz
              </Button>
            ) : (
              <>
                <Button onClick={() => navigate('/register')} variant="primary">
                  Get Started Free
                </Button>
                <Button onClick={() => navigate('/login')} variant="outline">
                  Sign In
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-card card-1">
            <span className="card-icon">📖</span>
            <span className="card-text">Learn</span>
          </div>
          <div className="floating-card card-2">
            <span className="card-icon">✍️</span>
            <span className="card-text">Practice</span>
          </div>
          <div className="floating-card card-3">
            <span className="card-icon">🏆</span>
            <span className="card-text">Excel</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2>Why Choose Vocab Builder?</h2>
          <p>Everything you need to master English vocabulary</p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quiz Section */}
      <section className="quiz-section">
        <div className="quiz-card">
          <div className="quiz-card-content">
            <div className="quiz-icon-wrapper">
              <span className="quiz-icon">📝</span>
            </div>
            <div className="quiz-info">
              <h2>Test Your Knowledge</h2>
              <p>Take a comprehensive quiz with 10 carefully crafted questions to assess your vocabulary skills</p>
              <ul className="quiz-features-list">
                <li>✓ Multiple choice questions</li>
                <li>✓ Instant feedback</li>
                <li>✓ Track your progress</li>
              </ul>
            </div>
          </div>
          <div className="quiz-action">
            <Button
              onClick={handleQuizClick}
              variant="primary"
              fullWidth
            >
              {authService.isAuthenticated() ? 'Start Quiz' : 'Sign In to Start Quiz'}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
