import React, { useState, useEffect, useCallback } from 'react';
import { wordService } from '../../services/api';
import { authService } from '../../services/api';
import type { WordResponse } from '../../types';
import './WordCarousel.css';

const WordCarousel: React.FC = () => {
  const [words, setWords] = useState<WordResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % words.length);
  }, [words.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length);
  }, [words.length]);

  const loadWords = async () => {
    setLoading(true);
    setError('');
    try {
      // Load 5 words for the carousel
      const loadedWords: WordResponse[] = [];
      for (let i = 0; i < 5; i++) {
        try {
          const word = await wordService.getRandomWord();
          loadedWords.push(word);
        } catch (err) {
          // If one fails, continue with others
          console.error('Failed to load word:', err);
        }
      }
      if (loadedWords.length > 0) {
        setWords(loadedWords);
      } else {
        setError('Failed to load words. Please try again.');
      }
    } catch (err: any) {
      setError('Failed to load words. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authService.isAuthenticated()) {
      loadWords();
    }
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (words.length === 0) return;
      
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [words.length, handlePrev, handleNext]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const handleRefresh = () => {
    loadWords();
    setCurrentIndex(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      handleNext();
    }
    if (isRightSwipe) {
      handlePrev();
    }
  };

  if (!authService.isAuthenticated()) {
    return (
      <div className="carousel-auth-prompt">
        <div className="auth-prompt-icon">🔒</div>
        <h3>Sign In to Discover Words</h3>
        <p>Create an account or sign in to explore our vocabulary collection</p>
      </div>
    );
  }

  if (loading && words.length === 0) {
    return (
      <div className="carousel-loading">
        <div className="loading-spinner"></div>
        <p>Loading words...</p>
      </div>
    );
  }

  if (error && words.length === 0) {
    return (
      <div className="carousel-error">
        <div className="error-icon">⚠️</div>
        <p>{error}</p>
        <button onClick={loadWords} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  if (words.length === 0) {
    return null;
  }

  return (
    <div className="word-carousel-container">
      <div className="carousel-header">
        <div className="carousel-title-section">
          <h3>Word {currentIndex + 1} of {words.length}</h3>
          <button onClick={handleRefresh} className="refresh-btn" title="Load new words">
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="carousel-wrapper">
        <button
          className="carousel-nav-btn carousel-prev"
          onClick={handlePrev}
          aria-label="Previous word"
        >
          ‹
        </button>

        <div 
          className="carousel-slide-container"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="carousel-slide"
            style={{
              transform: `translateX(-${currentIndex * 100}%)`,
            }}
          >
            {words.map((word, index) => (
              <div key={index} className="carousel-word-card">
                <div className="word-card-header">
                  <h2 className="word-title">{word.word}</h2>
                  {word.partOfSpeech && (
                    <span className="word-tag">{word.partOfSpeech}</span>
                  )}
                </div>
                <div className="word-card-body">
                  <div className="word-section">
                    <div className="section-label">
                      <span className="label-icon">📖</span>
                      Definition
                    </div>
                    <p className="word-definition">{word.definition}</p>
                  </div>
                  {word.example && (
                    <div className="word-section">
                      <div className="section-label">
                        <span className="label-icon">💡</span>
                        Example
                      </div>
                      <p className="word-example">"{word.example}"</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          className="carousel-nav-btn carousel-next"
          onClick={handleNext}
          aria-label="Next word"
        >
          ›
        </button>
      </div>

      <div className="carousel-indicators">
        {words.map((_, index) => (
          <button
            key={index}
            className={`indicator-dot ${index === currentIndex ? 'active' : ''}`}
            onClick={() => goToSlide(index)}
            aria-label={`Go to word ${index + 1}`}
          />
        ))}
      </div>

      <div className="carousel-actions">
        <button onClick={handlePrev} className="action-btn prev-btn">
          ← Previous
        </button>
        <button onClick={handleNext} className="action-btn next-btn">
          Next →
        </button>
      </div>
    </div>
  );
};

export default WordCarousel;

