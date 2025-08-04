import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../controllers/AuthController';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/ApiService';
import { Award, Clock, CheckCircle, XCircle, RotateCcw, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import './Quiz.css';

const Quiz = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isLoading, setIsLoading] = useState(false);
  const [difficulty] = useState('medium');

  const loadQuizCallback = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ApiService.getQuiz(difficulty, 5);
      
      if (response.success && response.quiz.questions) {
        setQuiz(response.quiz);
        setCurrentQuestion(0);
        setSelectedAnswers({});
        setShowResults(false);
        setScore(0);
        setTimeLeft(300);
      } else {
        toast.error('Failed to load quiz');
      }
    } catch (error) {
      console.error('Quiz loading error:', error);
      toast.error(error.message || 'Failed to load quiz');
    } finally {
      setIsLoading(false);
    }
  }, [difficulty]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadQuizCallback();
  }, [user, navigate, loadQuizCallback]);

  const handleSubmitQuizCallback = useCallback(() => {
    let correctAnswers = 0;
    quiz.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correct_answer) {
        correctAnswers++;
      }
    });
    
    const finalScore = Math.round((correctAnswers / quiz.questions.length) * 100);
    setScore(finalScore);
    setShowResults(true);
    
    // Show success message based on score
    if (finalScore >= 80) {
      toast.success('Excellent! You have great skin health knowledge!');
    } else if (finalScore >= 60) {
      toast.success('Good job! Keep learning about skin health!');
    } else {
      toast('Keep studying! Skin health is important!', { icon: '📚' });
    }
  }, [quiz, selectedAnswers]);

  useEffect(() => {
    if (quiz && !showResults && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResults) {
      handleSubmitQuizCallback();
    }
  }, [timeLeft, quiz, showResults, handleSubmitQuizCallback]);



  const handleAnswerSelect = (questionIndex, answer) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: answer
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };



  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    return 'needs-improvement';
  };

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="quiz-container">
        <div className="quiz-loading">
          <div className="loading">
            <Award className="pulse" size={48} />
          </div>
          <h3>Loading Quiz...</h3>
          <p>Preparing your skin health challenge</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="quiz-container">
        <div className="quiz-results">
          <div className="results-header">
            <Trophy className={`trophy-icon ${getScoreColor(score)}`} size={64} />
            <h2>Quiz Complete!</h2>
            <div className={`score-display ${getScoreColor(score)}`}>
              {score}%
            </div>
          </div>

          <div className="results-summary">
            <div className="summary-card">
              <h3>Your Performance</h3>
              <div className="performance-stats">
                <div className="stat">
                  <span className="stat-label">Correct Answers</span>
                  <span className="stat-value">
                    {Math.round((score / 100) * quiz.questions.length)} / {quiz.questions.length}
                  </span>
                </div>
                <div className="stat">
                  <span className="stat-label">Accuracy</span>
                  <span className="stat-value">{score}%</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Difficulty</span>
                  <span className="stat-value">{difficulty}</span>
                </div>
              </div>
            </div>

            <div className="answers-review">
              <h3>Review Your Answers</h3>
              {quiz.questions.map((question, index) => {
                const userAnswer = selectedAnswers[index];
                const isCorrect = userAnswer === question.correct_answer;
                
                return (
                  <div key={index} className={`answer-review ${isCorrect ? 'correct' : 'incorrect'}`}>
                    <div className="question-header">
                      {isCorrect ? (
                        <CheckCircle className="result-icon correct" size={20} />
                      ) : (
                        <XCircle className="result-icon incorrect" size={20} />
                      )}
                      <span className="question-number">Question {index + 1}</span>
                    </div>
                    <p className="question-text">{question.question}</p>
                    <div className="answer-details">
                      <p><strong>Your Answer:</strong> {userAnswer || 'Not answered'}</p>
                      <p><strong>Correct Answer:</strong> {question.correct_answer}</p>
                      {question.explanation && (
                        <p className="explanation"><strong>Explanation:</strong> {question.explanation}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="results-actions">
            <button className="btn btn-primary" onClick={loadQuizCallback}>
              <RotateCcw size={16} />
              Take Another Quiz
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="quiz-container">
        <div className="quiz-error">
          <h3>Unable to load quiz</h3>
          <p>Please try again later</p>
          <button className="btn btn-primary" onClick={loadQuizCallback}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <div className="quiz-info">
          <h2>Skin Health Quiz</h2>
          <div className="quiz-meta">
            <span className="difficulty-badge">{difficulty} difficulty</span>
            <span className="progress">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </span>
          </div>
        </div>
        
        <div className="quiz-timer">
          <Clock size={20} />
          <span className={timeLeft < 60 ? 'timer-warning' : ''}>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="quiz-progress">
        <div 
          className="progress-bar" 
          style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
        ></div>
      </div>

      <div className="quiz-content">
        <div className="question-card">
          <h3 className="question-text">{question.question}</h3>
          
          <div className="answer-options">
            {question.options.map((option, index) => {
              const optionLetter = option.charAt(0);
              const isSelected = selectedAnswers[currentQuestion] === optionLetter;
              
              return (
                <button
                  key={index}
                  className={`answer-option ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleAnswerSelect(currentQuestion, optionLetter)}
                >
                  <span className="option-letter">{optionLetter}</span>
                  <span className="option-text">{option.substring(3)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="quiz-navigation">
          <button
            className="btn btn-secondary"
            onClick={handlePreviousQuestion}
            disabled={currentQuestion === 0}
          >
            Previous
          </button>
          
          <div className="question-indicators">
            {quiz.questions.map((_, index) => (
              <button
                key={index}
                className={`question-indicator ${
                  index === currentQuestion ? 'current' : ''
                } ${selectedAnswers[index] ? 'answered' : ''}`}
                onClick={() => setCurrentQuestion(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestion === quiz.questions.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={handleSubmitQuizCallback}
              disabled={Object.keys(selectedAnswers).length === 0}
            >
              Submit Quiz
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={handleNextQuestion}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Quiz;
