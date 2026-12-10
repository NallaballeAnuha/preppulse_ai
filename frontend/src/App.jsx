import { useState } from 'react';
import { Sparkles, LogOut } from 'lucide-react';
import Login from './components/Login';
import AnalyzerView from './components/AnalyzerView';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('username') || null);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('username');
    setUser(null);
  };

  if (!user) {
    return <Login onLoginSuccess={(username) => setUser(username)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
            <Sparkles className="w-5 h-5" />
            <span>PrepPulse AI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">
              Hi, <strong className="text-slate-800">{user}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="py-6">
        <AnalyzerView />
      </main>
    </div>
  );
}