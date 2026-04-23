import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isAuthenticated } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/leaderboard', label: 'Hall of Fame', icon: '🏆' },
    ...(user?.role === 'faculty' ? [{ path: '/admin', label: 'Admin Panel', icon: '⚙️' }] : []),
  ];

  if (!isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-3">
              <img src="/images/ptut-logo.png" alt="PTUT" className="w-9 h-9 object-contain" />
              <div className="hidden sm:block">
                <h1 className="text-base font-bold text-ptut-red-800 leading-tight">PTUT</h1>
                <p className="text-[10px] text-ptut-red-600 -mt-0.5 font-medium">Online Quiz System</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(item => (
                <Link key={item.path} to={item.path}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    location.pathname === item.path
                      ? 'bg-ptut-red-50 text-ptut-red-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}>
                  <span className="mr-1.5">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.department} • {user.roll_no}</p>
              </div>
              <div className="w-9 h-9 bg-ptut-red-100 text-ptut-red-700 rounded-full flex items-center justify-center font-bold text-sm">
                {user.name.charAt(0)}
              </div>
              <button onClick={handleLogout}
                className="hidden sm:block text-sm text-ptut-red-600 hover:text-ptut-red-800 font-medium px-3 py-1.5 rounded-lg hover:bg-ptut-red-50 transition">
                Logout
              </button>
              {/* Mobile menu button */}
              <button onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition">
                <span className="text-xl">{mobileOpen ? '✕' : '☰'}</span>
              </button>
            </div>
          </div>

          {/* Mobile Nav */}
          {mobileOpen && (
            <div className="md:hidden pb-4 border-t border-gray-100 pt-3 space-y-1">
              {navItems.map(item => (
                <Link key={item.path} to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                    location.pathname === item.path
                      ? 'bg-ptut-red-50 text-ptut-red-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}>
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
              <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-ptut-red-600 hover:bg-ptut-red-50 transition">
                <span className="mr-2">🚪</span> Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-gray-400">© 2025 PTUT Online Quiz System</p>
          <p className="text-xs text-gray-400">Punjab Tianjin University of Technology, Lahore</p>
        </div>
      </footer>
    </div>
  );
}
