import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { startQuizAttempt, submitQuizAttempt, type AttemptSubmission } from '../api/quizzes';

export default function QuizArena() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { quizzes, user, isLoadingQuizzes, reloadResults } = useApp();
  const quiz = quizzes.find(q => q.id === quizId);

  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(quiz ? quiz.timeLimit * 60 : 900);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [tabWarnings, setTabWarnings] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<Array<{ id: string; text: string; options: string[] }>>([]);
  const [reviewData, setReviewData] = useState<AttemptSubmission['review']>([]);
  const [loadError, setLoadError] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    const startAttempt = async () => {
      if (!quizId || !user?.id) return;
      try {
        setLoadError('');
        const started = await startQuizAttempt(quizId, user.id);
        setAttemptId(started.attemptId);
        setActiveQuestions(started.questions);
        setTimeLeft(started.quiz.timeLimit * 60);
        startTimeRef.current = Date.now();
      } catch (_error) {
        setLoadError('Failed to start quiz. Please try again.');
      }
    };

    void startAttempt();
  }, [quizId, user?.id]);

  const totalQ = activeQuestions.length;
  const answeredCount = Object.keys(answers).length;
  const progress = totalQ > 0 ? (answeredCount / totalQ) * 100 : 0;

  useEffect(() => {
    if (isFinished || isPaused) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isFinished, isPaused]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !isFinished) {
        setTabWarnings(prev => {
          const newCount = prev + 1;
          if (newCount >= 3) handleSubmit(true);
          return newCount;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isFinished]);

  const handleSubmit = useCallback((_auto = false) => {
    if (isFinished) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setIsFinished(true);
    setIsPaused(true);
    if (!quiz || !user || !attemptId) return;

    const answersByQuestionId: Record<string, number> = {};
    activeQuestions.forEach((question, index) => {
      if (answers[index] !== undefined) {
        answersByQuestionId[question.id] = answers[index];
      }
    });

    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    void submitQuizAttempt(quiz.id, attemptId, answersByQuestionId, timeTaken)
      .then(async (submission) => {
        setScore(submission.score);
        setReviewData(submission.review);
        await reloadResults();
      })
      .catch(() => {
        setLoadError('Failed to submit quiz attempt.');
      });
  }, [isFinished, quiz, user, answers, attemptId, activeQuestions, reloadResults]);

  if (isLoadingQuizzes || (!attemptId && !loadError)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">⏳</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Loading Quiz</h2>
        <p className="text-gray-500 mb-6">Please wait while quiz details are loaded.</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">❌</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Quiz Not Found</h2>
        <p className="text-gray-500 mb-6">The quiz you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/dashboard')}
          className="px-6 py-2.5 bg-ptut-red-700 text-white rounded-lg font-medium hover:bg-ptut-red-800 transition">
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Quiz Error</h2>
        <p className="text-gray-500 mb-6">{loadError}</p>
        <button onClick={() => navigate('/dashboard')}
          className="px-6 py-2.5 bg-ptut-red-700 text-white rounded-lg font-medium hover:bg-ptut-red-800 transition">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const question = activeQuestions[currentQ];
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isLowTime = timeLeft < 60;
  const isVeryLowTime = timeLeft < 30;

  if (isFinished) {
    const correctCount = reviewData.filter((item) => item.isCorrect).length;
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className={`p-8 text-center text-white ${score >= 80 ? 'bg-gradient-to-r from-green-600 to-emerald-600' : score >= 60 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-ptut-red-600 to-ptut-red-700'}`}>
            <div className="text-6xl mb-4">{score >= 80 ? '🎉' : score >= 60 ? '👍' : '📚'}</div>
            <h2 className="text-3xl font-bold mb-1">Quiz Complete!</h2>
            <p className="text-white/80 text-sm">Here are your results</p>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-ptut-red-700">{score}%</div>
                <div className="text-xs text-gray-500 mt-1">Score</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-gray-900">{correctCount}/{reviewData.length}</div>
                <div className="text-xs text-gray-500 mt-1">Correct Answers</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-gray-900">{Math.floor((Date.now() - startTimeRef.current) / 60000)}m</div>
                <div className="text-xs text-gray-500 mt-1">Time Taken</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-gray-900">{tabWarnings}</div>
                <div className="text-xs text-gray-500 mt-1">Tab Switches</div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <h3 className="text-sm font-semibold text-gray-700">Answer Review</h3>
              {reviewData.map((q, i) => {
                const isCorrect = q.isCorrect;
                return (
                  <div key={q.questionId} className={`p-3 rounded-lg border text-sm ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <div className="font-medium text-gray-900 mb-1">Q{i + 1}: {q.text}</div>
                    <div className="text-xs">
                      {isCorrect ? (
                        <span className="text-green-700">✅ Correct: {q.options['ABCD'.indexOf(q.correctOption)]}</span>
                      ) : (
                        <span className="text-red-700">
                          ❌ Your answer: {q.selectedOption ? q.options['ABCD'.indexOf(q.selectedOption)] : 'Not answered'} — Correct: {q.options['ABCD'.indexOf(q.correctOption)]}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button onClick={() => navigate('/dashboard')}
                className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition text-sm">
                Back to Dashboard
              </button>
              <button onClick={() => navigate('/leaderboard')}
                className="flex-1 bg-ptut-red-700 text-white py-2.5 rounded-lg font-medium hover:bg-ptut-red-800 transition text-sm">
                View Leaderboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Quiz Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{quiz.title}</h2>
            <p className="text-xs text-gray-500">{quiz.department}</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono font-bold text-lg ${
            isVeryLowTime ? 'bg-red-100 text-red-700 animate-pulse' :
            isLowTime ? 'bg-orange-100 text-orange-700' : 'bg-ptut-red-50 text-ptut-red-700'
          }`}>
            <span>⏱️</span>
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div className="bg-gradient-to-r from-ptut-red-600 to-ptut-red-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
            {answeredCount}/{totalQ} answered
          </span>
        </div>

        {/* Question Navigator */}
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {activeQuestions.map((_, i) => (
            <button key={i} onClick={() => setCurrentQ(i)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                i === currentQ ? 'bg-ptut-red-700 text-white ring-2 ring-ptut-red-300' :
                answers[i] !== undefined ? 'bg-green-100 text-green-700 border border-green-300' :
                'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Warning */}
      {tabWarnings > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2 animate-fade-in">
          <span>⚠️</span>
          <span>Tab switch detected! {3 - tabWarnings} warning(s) remaining. Quiz will auto-submit after 3 warnings.</span>
        </div>
      )}

      {/* Question Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="bg-ptut-red-100 text-ptut-red-700 text-xs font-bold px-3 py-1 rounded-full">
            Question {currentQ + 1} of {totalQ}
          </span>
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${
            answers[currentQ] !== undefined ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {answers[currentQ] !== undefined ? '✅ Answered' : '⬜ Not answered'}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-6 leading-relaxed">
          {question.text}
        </h3>

        <div className="space-y-3">
          {question.options.map((option, optIdx) => (
            <button key={optIdx} onClick={() => setAnswers(prev => ({ ...prev, [currentQ]: optIdx }))}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-3 text-sm ${
                answers[currentQ] === optIdx
                  ? 'border-ptut-red-500 bg-ptut-red-50 text-ptut-red-900'
                  : 'border-gray-200 hover:border-ptut-red-300 hover:bg-ptut-red-50/50'
              }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                answers[currentQ] === optIdx
                  ? 'bg-ptut-red-600 text-white'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {String.fromCharCode(65 + optIdx)}
              </div>
              <span>{option}</span>
            </button>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
          <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
            disabled={currentQ === 0}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition disabled:opacity-40 disabled:cursor-not-allowed">
            ← Previous
          </button>

          <button onClick={() => setShowConfirm(true)}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-ptut-red-600 to-ptut-red-700 text-white hover:from-ptut-red-700 hover:to-ptut-red-800 transition shadow-md shadow-ptut-red-500/20">
            ✓ Submit Quiz
          </button>

          {currentQ < totalQ - 1 ? (
            <button onClick={() => setCurrentQ(currentQ + 1)}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-ptut-red-700 text-white hover:bg-ptut-red-800 transition">
              Next →
            </button>
          ) : (
            <button onClick={() => setShowConfirm(true)}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-ptut-red-600 to-ptut-red-700 text-white hover:from-ptut-red-700 hover:to-ptut-red-800 transition shadow-md shadow-ptut-red-500/20">
              ✓ Submit Quiz
            </button>
          )}
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-slide-up">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Submit Quiz?</h3>
            <p className="text-sm text-gray-500 mb-4">
              You have answered <strong className="text-gray-900">{answeredCount}</strong> out of <strong className="text-gray-900">{totalQ}</strong> questions.
              {answeredCount < totalQ && (
                <span className="block mt-1 text-orange-600">
                  ⚠️ {totalQ - answeredCount} question(s) are unanswered.
                </span>
              )}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition">
                Cancel
              </button>
              <button onClick={() => { setShowConfirm(false); handleSubmit(); }}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-ptut-red-700 text-white hover:bg-ptut-red-800 transition">
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
