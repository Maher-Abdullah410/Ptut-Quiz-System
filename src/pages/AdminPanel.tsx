import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, DEPARTMENT_ICONS } from '../types';
import type { Department, Question } from '../types';
import { fetchWrongAnswers, type WrongAnswerRow } from '../api/results';

export default function AdminPanel() {
  const { user, quizzes, results, addQuiz, deleteQuiz, getResultsByDepartment, isLoadingQuizzes, quizError } = useApp();

  const [activeTab, setActiveTab] = useState<'create' | 'manage' | 'analytics'>('create');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState<Department>(user?.department || 'IT');
  const [timeLimit, setTimeLimit] = useState(15);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState({ text: '', options: ['', '', '', ''], correctAnswer: 0 });
  const [submissionStatus, setSubmissionStatus] = useState('');
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswerRow[]>([]);

  useEffect(() => {
    const loadWrongAnswers = async () => {
      try {
        const rows = await fetchWrongAnswers();
        setWrongAnswers(rows);
      } catch (_error) {
        setWrongAnswers([]);
      }
    };
    void loadWrongAnswers();
  }, [results.length]);

  const handleAddQuestion = () => {
    if (!currentQ.text || currentQ.options.some(o => !o)) return;
    setQuestions(prev => [...prev, { ...currentQ, id: `q-${Date.now()}` }]);
    setCurrentQ({ text: '', options: ['', '', '', ''], correctAnswer: 0 });
  };

  const handlePublishQuiz = async () => {
    if (!title || !description || questions.length === 0) return;
    const success = await addQuiz({
      id: `quiz-${department.toLowerCase().replace(/\s/g, '-')}-${Date.now()}`,
      title, department, description, questions, timeLimit,
      createdBy: user?.id || '', createdAt: new Date().toISOString().split('T')[0], isActive: true,
    });
    if (!success) {
      setSubmissionStatus('Failed to publish quiz. Please verify backend is running.');
      return;
    }
    setTitle('');
    setDescription('');
    setQuestions([]);
    setSubmissionStatus('Quiz published successfully.');
  };

  const allResults = results;
  const avgScore = allResults.length > 0 ? Math.round(allResults.reduce((a, r) => a + r.score, 0) / allResults.length) : 0;
  const totalAttempts = allResults.length;
  const totalQuizzes = quizzes.length;
  const topDept = DEPARTMENTS.reduce((best, dept) => {
    const deptResults = getResultsByDepartment(dept);
    if (deptResults.length === 0) return best;
    const avg = deptResults.reduce((a, r) => a + r.score, 0) / deptResults.length;
    if (!best || avg > best.avg) return { dept, avg: Math.round(avg) };
    return best;
  }, null as { dept: Department; avg: number } | null);

  if (!user || user.role !== 'faculty') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-500">This page is only accessible to faculty members.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">⚙️ Admin Panel</h1>
        <p className="text-sm text-gray-500">Manage quizzes, view analytics, and track performance</p>
      </div>

      {quizError && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          ⚠️ {quizError}
        </div>
      )}

      {submissionStatus && (
        <div className={`mb-4 text-sm rounded-lg p-3 border ${
          submissionStatus.startsWith('Failed')
            ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-green-50 border-green-200 text-green-700'
        }`}>
          {submissionStatus}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl mb-1">📝</div>
          <div className="text-xl font-bold text-gray-900">{totalQuizzes}</div>
          <div className="text-xs text-gray-500">Total Quizzes</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl mb-1">✅</div>
          <div className="text-xl font-bold text-gray-900">{totalAttempts}</div>
          <div className="text-xs text-gray-500">Total Attempts</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl mb-1">📊</div>
          <div className="text-xl font-bold text-gray-900">{avgScore}%</div>
          <div className="text-xs text-gray-500">Avg Score</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl mb-1">🏆</div>
          <div className="text-sm font-bold text-gray-900 truncate">{topDept?.dept || '—'}</div>
          <div className="text-xs text-gray-500">Top Department</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
        {[
          { key: 'create' as const, label: 'Create Quiz', icon: '➕' },
          { key: 'manage' as const, label: 'Manage Quizzes', icon: '📋' },
          { key: 'analytics' as const, label: 'Analytics', icon: '📈' },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
              activeTab === tab.key ? 'bg-white text-ptut-red-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            <span className="mr-1.5">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Create Quiz Tab */}
      {activeTab === 'create' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">Quiz Details</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Quiz Title</label>
                <input value={title} onChange={e => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                  placeholder="e.g., Advanced Database Systems" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                <select value={department} onChange={e => setDepartment(e.target.value as Department)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm bg-white">
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm resize-none"
                  placeholder="Brief description of the quiz content..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Time Limit (minutes)</label>
                <input type="number" value={timeLimit} onChange={e => setTimeLimit(parseInt(e.target.value) || 10)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                  min="5" max="120" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">Add Question</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Question Text</label>
                <input value={currentQ.text} onChange={e => setCurrentQ(prev => ({ ...prev, text: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                  placeholder="Enter your question here..." />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-500 w-5 text-right">{String.fromCharCode(65 + i)}.</span>
                    <input value={opt} onChange={e => {
                      const newOpts = [...currentQ.options];
                      newOpts[i] = e.target.value;
                      setCurrentQ(prev => ({ ...prev, options: newOpts }));
                    }}
                      className={`flex-1 px-3 py-2 border rounded-lg outline-none transition text-sm ${
                        currentQ.correctAnswer === i
                          ? 'border-green-400 bg-green-50 focus:ring-2 focus:ring-green-500'
                          : 'border-gray-300 focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500'
                      }`}
                      placeholder={`Option ${String.fromCharCode(65 + i)}`} />
                    <button onClick={() => setCurrentQ(prev => ({ ...prev, correctAnswer: i }))}
                      className={`px-2 py-1.5 rounded-md text-xs font-bold transition ${
                        currentQ.correctAnswer === i ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-600'
                      }`}>✓</button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500">Click the ✓ button next to the correct answer</p>
              <p className="text-xs text-gray-500">Tip: Add a large question bank, students will get randomized questions per attempt.</p>
              <button onClick={handleAddQuestion}
                disabled={!currentQ.text || currentQ.options.some(o => !o)}
                className="px-5 py-2.5 rounded-lg text-sm font-medium bg-ptut-red-700 text-white hover:bg-ptut-red-800 transition disabled:opacity-40 disabled:cursor-not-allowed">
                ➕ Add Question
              </button>
            </div>

            {questions.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Added Questions ({questions.length})</h4>
                <div className="space-y-2">
                  {questions.map((q, i) => (
                    <div key={q.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-ptut-red-600">Q{i + 1}.</span>
                        <span className="text-sm text-gray-900 ml-2 truncate">{q.text}</span>
                      </div>
                      <button onClick={() => setQuestions(prev => prev.filter((_, j) => j !== i))}
                        className="ml-3 text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {questions.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <button onClick={handlePublishQuiz}
                  disabled={!title || !description}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-ptut-red-600 to-ptut-red-700 text-white hover:from-ptut-red-700 hover:to-ptut-red-800 transition shadow-lg shadow-ptut-red-500/25 disabled:opacity-40 disabled:cursor-not-allowed">
                  🚀 Publish Quiz ({questions.length} questions)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Manage Quizzes Tab */}
      {activeTab === 'manage' && (
        <div className="space-y-4">
          {isLoadingQuizzes ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="text-4xl mb-3">⏳</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Loading Quizzes</h3>
              <p className="text-sm text-gray-500">Fetching quizzes from backend...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="text-4xl mb-3">📭</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No Quizzes Yet</h3>
              <p className="text-sm text-gray-500">Create your first quiz using the Create Quiz tab.</p>
            </div>
          ) : (
            quizzes.map(quiz => {
              const quizResults = results.filter(r => r.quiz_id === quiz.id);
              const avgScoreForQuiz = quizResults.length > 0
                ? Math.round(quizResults.reduce((a, r) => a + r.score, 0) / quizResults.length) : 0;
              return (
                <div key={quiz.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-ptut-red-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                        {DEPARTMENT_ICONS[quiz.department]}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-gray-900">{quiz.title}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">{quiz.department} • {quiz.questions.length} questions • {quiz.timeLimit} min</p>
                        <p className="text-xs text-gray-400 mt-1">Created: {quiz.createdAt}</p>
                        <div className="flex gap-3 mt-2">
                          <span className="text-xs bg-ptut-red-50 text-ptut-red-700 px-2 py-0.5 rounded-full">{quizResults.length} attempts</span>
                          <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Avg: {avgScoreForQuiz}%</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={async () => {
                      if (!confirm('Delete this quiz?')) return;
                      const success = await deleteQuiz(quiz.id);
                      setSubmissionStatus(success ? 'Quiz deleted successfully.' : 'Failed to delete quiz from backend.');
                    }}
                      className="text-red-400 hover:text-red-600 text-sm p-2 rounded-lg hover:bg-red-50 transition">🗑️</button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">Department-Wise Performance</h3>
            <div className="space-y-4">
              {DEPARTMENTS.map(dept => {
                const deptResults = getResultsByDepartment(dept);
                const avg = deptResults.length > 0 ? Math.round(deptResults.reduce((a, r) => a + r.score, 0) / deptResults.length) : 0;
                return (
                  <div key={dept}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span>{DEPARTMENT_ICONS[dept]}</span>
                        <span className="text-sm font-medium text-gray-700">{dept}</span>
                        <span className="text-xs text-gray-400">({deptResults.length} attempts)</span>
                      </div>
                      <span className="text-sm font-bold text-gray-900">{avg}%</span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${
                        avg >= 80 ? 'bg-gradient-to-r from-green-500 to-green-400' :
                        avg >= 60 ? 'bg-gradient-to-r from-yellow-500 to-yellow-400' :
                        avg > 0 ? 'bg-gradient-to-r from-ptut-red-500 to-ptut-red-400' : 'bg-gray-300'
                      }`} style={{ width: `${avg}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">Recent Results</h3>
            {results.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No results available yet.</p>
            ) : (
              <div className="space-y-2">
                {[...results].reverse().slice(0, 10).map(r => (
                  <div key={r.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-ptut-red-100 text-ptut-red-700 rounded-full flex items-center justify-center font-bold text-xs">
                        {r.user_name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{r.user_name}</div>
                        <div className="text-xs text-gray-500">{r.quiz_title}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-bold ${
                        r.score >= 80 ? 'text-green-600' : r.score >= 60 ? 'text-yellow-600' : 'text-ptut-red-600'
                      }`}>{r.score}%</div>
                      <div className="text-xs text-gray-400">{r.department}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">Wrong Question Insights</h3>
            {wrongAnswers.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No wrong answers recorded yet.</p>
            ) : (
              <div className="space-y-3 max-h-[28rem] overflow-auto pr-1">
                {wrongAnswers.slice(0, 50).map((item, index) => (
                  <div key={`${item.attempt_id}-${index}`} className="border border-red-100 bg-red-50/40 rounded-lg p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900">{item.user_name} ({item.user_roll})</p>
                      <p className="text-xs text-gray-500">{new Date(item.submitted_at).toLocaleString()}</p>
                    </div>
                    <p className="text-xs text-gray-600 mb-1">Quiz: {item.quiz_title} • {item.department}</p>
                    <p className="text-sm text-gray-800 mb-2">{item.question_text}</p>
                    <p className="text-xs text-red-700">
                      Selected: <strong>{item.selected_option || 'Not answered'}</strong> • Correct: <strong>{item.correct_option}</strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
