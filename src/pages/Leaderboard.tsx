import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, DEPARTMENT_ICONS } from '../types';
import type { Department } from '../types';

export default function Leaderboard() {
  const { user, getResultsByDepartment } = useApp();
  const [selectedDept, setSelectedDept] = useState<Department>(user?.department || 'IT');

  const deptResults = getResultsByDepartment(selectedDept);

  const rankedResults = useMemo(() => {
    const sorted = [...deptResults].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.timeTaken - b.timeTaken;
    });
    return sorted.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [deptResults]);

  const topThree = rankedResults.slice(0, 3);

  const medals = ['🥇', '🥈', '🥉'];
  const medalColors = [
    'from-yellow-400 to-yellow-500 border-yellow-400',
    'from-gray-300 to-gray-400 border-gray-300',
    'from-orange-400 to-orange-500 border-orange-400',
  ];
  const podiumHeights = ['h-28 sm:h-36', 'h-20 sm:h-28', 'h-16 sm:h-20'];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🏆 Hall of Fame</h1>
        <p className="text-gray-500 text-sm">Top performers across departments</p>
      </div>

      {/* Department Selector */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {DEPARTMENTS.map(dept => (
          <button key={dept} onClick={() => setSelectedDept(dept)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition border ${
              selectedDept === dept
                ? 'bg-ptut-red-700 text-white border-ptut-red-700 shadow-lg shadow-ptut-red-500/25'
                : 'bg-white text-gray-700 border-gray-200 hover:border-ptut-red-300 hover:bg-ptut-red-50'
            }`}>
            <span>{DEPARTMENT_ICONS[dept]}</span>
            <span className="hidden sm:inline">{dept}</span>
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="mb-10">
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            {/* 2nd Place */}
            {topThree[1] ? (
              <div className="text-center">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br ${medalColors[1]} border-4 mx-auto mb-3 flex items-center justify-center shadow-lg`}>
                  <span className="text-2xl sm:text-3xl font-bold text-white">{topThree[1].user_name.charAt(0)}</span>
                </div>
                <div className="text-sm font-bold text-gray-900 max-w-[100px] truncate mx-auto">{topThree[1].user_name}</div>
                <div className="text-xs text-gray-500">{topThree[1].user_roll}</div>
                <div className="text-sm font-semibold text-ptut-red-700 mt-1">{topThree[1].score}%</div>
                <div className="text-xs text-gray-400">{formatTime(topThree[1].timeTaken)}</div>
                <div className={`mt-2 ${podiumHeights[1]} bg-gradient-to-t from-gray-200 to-gray-100 rounded-t-xl flex items-start justify-center pt-3`}>
                  <span className="text-3xl">{medals[1]}</span>
                </div>
              </div>
            ) : <div className="w-16 sm:w-20" />}

            {/* 1st Place */}
            {topThree[0] ? (
              <div className="text-center -mt-4">
                <div className="text-xs text-yellow-600 font-bold mb-1">⭐ CHAMPION</div>
                <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br ${medalColors[0]} border-4 mx-auto mb-3 flex items-center justify-center shadow-xl`}>
                  <span className="text-3xl sm:text-4xl font-bold text-white">{topThree[0].user_name.charAt(0)}</span>
                </div>
                <div className="text-base font-bold text-gray-900 max-w-[120px] truncate mx-auto">{topThree[0].user_name}</div>
                <div className="text-xs text-gray-500">{topThree[0].user_roll}</div>
                <div className="text-lg font-bold text-ptut-red-700 mt-1">{topThree[0].score}%</div>
                <div className="text-xs text-gray-400">{formatTime(topThree[0].timeTaken)}</div>
                <div className={`mt-2 ${podiumHeights[0]} bg-gradient-to-t from-yellow-300 to-yellow-100 rounded-t-xl flex items-start justify-center pt-3`}>
                  <span className="text-4xl">{medals[0]}</span>
                </div>
              </div>
            ) : <div className="w-20 sm:w-24" />}

            {/* 3rd Place */}
            {topThree[2] ? (
              <div className="text-center">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br ${medalColors[2]} border-4 mx-auto mb-3 flex items-center justify-center shadow-lg`}>
                  <span className="text-2xl sm:text-3xl font-bold text-white">{topThree[2].user_name.charAt(0)}</span>
                </div>
                <div className="text-sm font-bold text-gray-900 max-w-[100px] truncate mx-auto">{topThree[2].user_name}</div>
                <div className="text-xs text-gray-500">{topThree[2].user_roll}</div>
                <div className="text-sm font-semibold text-ptut-red-700 mt-1">{topThree[2].score}%</div>
                <div className="text-xs text-gray-400">{formatTime(topThree[2].timeTaken)}</div>
                <div className={`mt-2 ${podiumHeights[2]} bg-gradient-to-t from-orange-200 to-orange-100 rounded-t-xl flex items-start justify-center pt-3`}>
                  <span className="text-3xl">{medals[2]}</span>
                </div>
              </div>
            ) : <div className="w-16 sm:w-20" />}
          </div>
        </div>
      )}

      {/* Rankings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">
            {DEPARTMENT_ICONS[selectedDept]} {selectedDept} Rankings
          </h3>
          <span className="text-xs text-gray-400">{rankedResults.length} participants</span>
        </div>

        {rankedResults.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📭</div>
            <h4 className="font-semibold text-gray-900 mb-1">No Results Yet</h4>
            <p className="text-sm text-gray-500">Be the first to take a quiz in this department!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Rank</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Roll No</th>
                  <th className="text-center px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Score</th>
                  <th className="text-center px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Time</th>
                  <th className="text-center px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Quiz</th>
                </tr>
              </thead>
              <tbody>
                {rankedResults.map((result) => (
                  <tr key={result.id} className={`border-b border-gray-50 hover:bg-gray-50 transition ${
                    result.user_id === user?.id ? 'bg-ptut-red-50' : ''
                  }`}>
                    <td className="px-4 sm:px-6 py-3">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                        result.rank <= 3
                          ? result.rank === 1 ? 'bg-yellow-100 text-yellow-700' : result.rank === 2 ? 'bg-gray-100 text-gray-600' : 'bg-orange-100 text-orange-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {result.rank <= 3 ? medals[result.rank - 1] : result.rank}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          result.rank === 1 ? 'bg-yellow-100 text-yellow-700' : result.rank === 2 ? 'bg-gray-100 text-gray-600' : result.rank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {result.user_name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{result.user_name}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-3 text-sm text-gray-500 hidden sm:table-cell">{result.user_roll}</td>
                    <td className="px-4 sm:px-6 py-3 text-center">
                      <span className={`text-sm font-bold ${
                        result.score >= 80 ? 'text-green-600' : result.score >= 60 ? 'text-yellow-600' : 'text-ptut-red-600'
                      }`}>
                        {result.score}%
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-3 text-center text-sm text-gray-500 hidden sm:table-cell">{formatTime(result.timeTaken)}</td>
                    <td className="px-4 sm:px-6 py-3 text-center text-xs text-gray-400 hidden md:table-cell max-w-[150px] truncate">{result.quiz_title}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
