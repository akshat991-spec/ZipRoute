import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import ShortenPage from './pages/ShortenPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { Link2 } from 'lucide-react';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="bg-blue-600 text-white p-2 rounded-lg group-hover:bg-blue-700 transition-colors">
                <Link2 size={24} strokeWidth={2.5} />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">ZipRoute</span>
            </Link>
            <nav className="flex gap-4">
              <Link to="/" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Shorten</Link>
              <Link to="/analytics" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Analytics</Link>
            </nav>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Routes>
            <Route path="/" element={<ShortenPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/analytics/:code" element={<AnalyticsPage />} />
          </Routes>
        </main>
        
        <footer className="mt-20 py-8 border-t border-slate-200 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} ZipRoute. A scalable system design project.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
