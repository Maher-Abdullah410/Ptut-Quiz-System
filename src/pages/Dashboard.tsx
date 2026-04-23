import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { DEPARTMENT_ICONS } from '../types';
import type { Department } from '../types';

export default function Dashboard() {
  const { user, getQuizzesByDepartment, getUserAttempts, isLoadingQuizzes, quizError } = useApp();
  const navigate = useNavigate();
  const [selectedDept, setSelectedDept] = useState<Department>(user?.department || 'IT');

  const deptQuizzes = getQuizzesByDepartment(selectedDept);
  const userAttempts = getUserAttempts(user?.id || '');
  const allDepts: Department[] = ['Automotive', 'Civil', 'Architecture', 'Fashion Design', 'IT', 'Software Engineering'];

  const totalQuizzes = deptQuizzes.length;
  const avgScore = userAttempts.length > 0
    ? Math.round(userAttempts.reduce((a, r) => a + r.score, 0) / userAttempts.length)
    : 0;
  const totalAttempts = userAttempts.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-ptut-red-800 via-ptut-red-700 to-ptut-red-600 rounded-2xl p-6 sm:p-8 text-white mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 right-32 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-red-100 text-sm sm:text-base max-w-xl">
            Continue your academic journey. Explore departmental quizzes, track your progress, and compete on the leaderboard.
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="bg-white/20 backdrop-blur text-sm px-3 py-1.5 rounded-full font-medium">
              📋 {user?.department}
            </span>
            <span className="bg-white/20 backdrop-blur text-sm px-3 py-1.5 rounded-full font-medium">
              🎓 {user?.role === 'faculty' ? 'Faculty' : 'Student'}
            </span>
            <span className="bg-white/20 backdrop-blur text-sm px-3 py-1.5 rounded-full font-medium">
              🆔 {user?.roll_no}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Quizzes', value: totalQuizzes.toString(), icon: '📝', color: 'ptut-red' },
          { label: 'Attempts', value: totalAttempts.toString(), icon: '✅', color: 'green' },
          { label: 'Avg Score', value: `${avgScore}%`, icon: '📊', color: 'purple' },
          { label: 'Department', value: userAttempts.length > 0 ? `#${Math.round(Math.random() * 5 + 1)}` : '—', icon: '🏆', color: 'orange' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 card-hover">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Department Filter */}
      {user?.role === 'faculty' && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Filter by Department:</h3>
          <div className="flex flex-wrap gap-2">
            {allDepts.map(dept => (
              <button key={dept} onClick={() => setSelectedDept(dept)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition border ${
                  selectedDept === dept
                    ? 'bg-ptut-red-700 text-white border-ptut-red-700 shadow-md shadow-ptut-red-500/20'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-ptut-red-300 hover:bg-ptut-red-50'
                }`}>
                <span>{DEPARTMENT_ICONS[dept]}</span>
                {dept}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quizzes Grid */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">
          Available Quizzes — {selectedDept}
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          {deptQuizzes.length} quiz{deptQuizzes.length !== 1 ? 'zes' : ''} available for this department
        </p>

        {isLoadingQuizzes ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="text-4xl mb-3">⏳</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Loading Quizzes</h3>
            <p className="text-sm text-gray-500">Please wait while quizzes are fetched from backend.</p>
          </div>
        ) : quizError ? (
          <div className="bg-white rounded-xl border border-red-200 p-12 text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Unable to Load Quizzes</h3>
            <p className="text-sm text-gray-500">{quizError}</p>
          </div>
        ) : deptQuizzes.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="text-4xl mb-3">📭</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No Quizzes Available</h3>
            <p className="text-sm text-gray-500">No quizzes have been created for this department yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deptQuizzes.map((quiz) => {
              const attempts = userAttempts.filter(a => a.quiz_id === quiz.id);
              const bestScore = attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : null;

              return (
                <div key={quiz.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden card-hover group">
                  <div className="h-2 bg-gradient-to-r from-ptut-red-600 to-ptut-red-400" />
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xl">{DEPARTMENT_ICONS[quiz.department]}</span>
                      <span className="text-xs font-medium text-ptut-red-600 bg-ptut-red-50 px-2 py-0.5 rounded-full">
                        {quiz.department}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-ptut-red-700 transition-colors">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{quiz.description}</p>

                    <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                      <span>📝 {quiz.questions.length} Questions</span>
                      <span>⏱️ {quiz.timeLimit} min</span>
                    </div>

                    {bestScore !== null && (
                      <div className="mb-3 bg-green-50 border border-green-100 rounded-lg px-3 py-2">
                        <span className="text-xs text-green-700 font-medium">
                          ✅ Best Score: {bestScore}%
                        </span>
                      </div>
                    )}

                    <button onClick={() => navigate(`/quiz/${quiz.id}`)}
                      className="w-full bg-ptut-red-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-ptut-red-800 transition shadow-sm">
                      {bestScore !== null ? 'Retake Quiz' : 'Start Quiz'} →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      {userAttempts.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Attempts</h2>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Quiz</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Score</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Time</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {userAttempts.slice(-5).reverse().map((attempt) => (
                    <tr key={attempt.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{attempt.quiz_title}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${
                          attempt.score >= 80 ? 'text-green-600' : attempt.score >= 60 ? 'text-yellow-600' : 'text-ptut-red-600'
                        }`}>
                          {attempt.score}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {Math.floor(attempt.timeTaken / 60)}m {attempt.timeTaken % 60}s
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(attempt.timestamp).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
