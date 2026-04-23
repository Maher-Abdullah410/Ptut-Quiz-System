import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { Department, UserRole } from '../types';
import { DEPARTMENTS } from '../types';

export default function LoginPage() {
  const { login, signup } = useApp();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [department, setDepartment] = useState<Department>('IT');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isLogin) {
      if (!email || !password) { setError('Please fill in all fields.'); return; }
      const res = await login(email, password);
      if (!res.success) setError(res.message);
      else { setSuccess(res.message); setTimeout(() => navigate('/dashboard'), 800); }
    } else {
      if (!name || !email || !password || !rollNo) { setError('Please fill in all fields.'); return; }
      const res = await signup({ name, email, password, roll_no: rollNo, department, role });
      if (!res.success) setError(res.message);
      else { setSuccess(res.message); setTimeout(() => navigate('/dashboard'), 800); }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ptut-red-950 via-ptut-red-900 to-ptut-red-800 p-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-ptut-red-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-red-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-ptut-red-600/5 rounded-full blur-3xl" />
        {/* Geometric pattern */}
        <div className="absolute top-0 right-0 w-full h-full opacity-5">
          <div className="absolute top-20 right-20 w-40 h-40 border border-white rounded-full" />
          <div className="absolute bottom-32 left-16 w-24 h-24 border border-white rotate-45" />
          <div className="absolute top-40 left-1/3 w-16 h-16 border border-white" />
        </div>
      </div>

      <div className="relative w-full max-w-5xl flex rounded-2xl shadow-2xl overflow-hidden bg-white/95 backdrop-blur animate-slide-up">
        {/* Left Panel - Branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-ptut-red-800 to-ptut-red-900 p-10 flex-col justify-between text-white relative overflow-hidden">
          {/* Decorative */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <img src="/images/ptut-logo.png" alt="PTUT" className="w-14 h-14 object-contain" />
              <div>
                <h1 className="text-xl font-bold leading-tight">PTUT</h1>
                <p className="text-red-200 text-xs">Online Quiz System</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-4 leading-snug">
              Punjab Tianjin University of Technology
            </h2>
            <p className="text-red-200 text-sm leading-relaxed mb-6">
              Test your knowledge, compete with peers, and track your academic progress through our comprehensive departmental quiz platform.
            </p>
            <div className="space-y-3">
              {[
                { icon: '📚', text: 'Department-Specific Quizzes' },
                { icon: '⏱️', text: 'Timed Assessment Environment' },
                { icon: '🏆', text: 'Real-Time Leaderboards' },
                { icon: '📊', text: 'Performance Analytics' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3 bg-white/10 rounded-lg px-4 py-2.5 backdrop-blur">
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="text-red-300 text-xs relative z-10">
            © 2025 PTUT. All rights reserved.
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="w-full lg:w-1/2 p-8 sm:p-10">
          {/* Mobile Branding */}
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <img src="/images/ptut-logo.png" alt="PTUT" className="w-12 h-12 object-contain" />
            <div>
              <h1 className="text-lg font-bold text-ptut-red-800 leading-tight">PTUT</h1>
              <p className="text-ptut-red-600 text-xs">Online Quiz System</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              {isLogin ? 'Welcome Back!' : 'Create Account'}
            </h2>
            <p className="text-gray-500 text-sm">
              {isLogin ? 'Sign in to continue to your dashboard' : 'Register to start taking quizzes'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg animate-fade-in">
              ❌ {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg animate-fade-in">
              ✅ {success}
            </div>
          )}

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${isLogin ? 'bg-ptut-red-700 text-white shadow-md' : 'text-gray-600 hover:text-gray-900'}`}>
              Sign In
            </button>
            <button onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${!isLogin ? 'bg-ptut-red-700 text-white shadow-md' : 'text-gray-600 hover:text-gray-900'}`}>
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                    placeholder="Enter your full name" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Roll Number</label>
                    <input type="text" value={rollNo} onChange={e => setRollNo(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                      placeholder="PTUT-2024-XXX" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
                    <select value={role} onChange={e => setRole(e.target.value as UserRole)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm bg-white">
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                  <select value={department} onChange={e => setDepartment(e.target.value as Department)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm bg-white">
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                placeholder="yourname@ptut.edu.pk" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ptut-red-500 focus:border-ptut-red-500 outline-none transition text-sm"
                placeholder="Enter your password" />
            </div>

            {isLogin && (
              <div className="bg-ptut-red-50 border border-ptut-red-100 rounded-lg p-3">
                <p className="text-xs text-ptut-red-700">
                  <strong>🔑 Demo Accounts:</strong><br />
                  Student: ahmad@ptut.edu.pk / pass123<br />
                  Faculty: imran@ptut.edu.pk / pass123
                </p>
              </div>
            )}

            <button type="submit"
              className="w-full bg-gradient-to-r from-ptut-red-700 to-ptut-red-600 text-white py-2.5 rounded-lg font-medium hover:from-ptut-red-800 hover:to-ptut-red-700 transition shadow-lg shadow-ptut-red-500/25 text-sm">
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
              className="text-sm text-ptut-red-600 hover:text-ptut-red-800 font-medium">
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <button onClick={() => navigate('/')}
              className="text-xs text-gray-400 hover:text-ptut-red-600 transition flex items-center justify-center gap-1 mx-auto">
              ← Back to PTUT Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
