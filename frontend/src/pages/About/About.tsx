import React from 'react';
import './About.css';

const About: React.FC = () => {
  return (
    <div className="about-container">
      <div className="about-hero">
        <h1>About Vocab Builder</h1>
        <p className="about-subtitle">Your personal vocabulary learning companion</p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <h2>Our Mission</h2>
          <p>
            Vocab Builder is designed to help you expand your vocabulary in a fun and engaging way.
            Whether you're a student, professional, or language enthusiast, our platform provides
            the tools you need to master new words and improve your language skills.
          </p>
        </section>

        <section className="about-section">
          <h2>Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Word Learning</h3>
              <p>Discover new words with definitions and examples to enhance your understanding.</p>
            </div>
            <div className="feature-card">
              <h3>Interactive Quizzes</h3>
              <p>Test your knowledge with engaging quizzes that help reinforce what you've learned.</p>
            </div>
            <div className="feature-card">
              <h3>Progress Tracking</h3>
              <p>Monitor your learning journey and see your vocabulary grow over time.</p>
            </div>
            <div className="feature-card">
              <h3>Personalized Learning</h3>
              <p>Get word recommendations based on your language level and learning goals.</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Sign Up</h3>
                <p>Create your free account and set your language level</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Learn Words</h3>
                <p>Generate random words and learn their meanings and usage</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Take Quizzes</h3>
                <p>Test your knowledge with interactive vocabulary quizzes</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Track Progress</h3>
                <p>Monitor your learning progress on your dashboard</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;

