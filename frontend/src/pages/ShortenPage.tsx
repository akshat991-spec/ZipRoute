import React, { useState } from 'react';
import axios from 'axios';
import { Copy, Check, ArrowRight, Zap, Shield, BarChart3 } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function ShortenPage() {
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setCopied(false);

    try {
      const payload: any = { originalUrl: url };
      if (alias) payload.customAlias = alias;
      
      const res = await axios.post(`${API_BASE}/shorten`, payload);
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.shortUrl) {
      navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
          Short links, <span className="text-blue-600">big results.</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          A powerful URL shortener built for speed, analytics, and scale. Create clean links that track clicks and provide deep insights.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 sm:p-10 border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="url" className="block text-sm font-semibold text-slate-700 mb-2">Destination URL</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <ArrowRight className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="url"
                id="url"
                required
                placeholder="https://example.com/very/long/path?param=1"
                className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-slate-800 text-lg"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="alias" className="block text-sm font-semibold text-slate-700 mb-2">Custom Alias (Optional)</label>
            <div className="flex rounded-xl shadow-sm">
              <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-500 sm:text-sm font-medium">
                ziproute.com/
              </span>
              <input
                type="text"
                id="alias"
                placeholder="my-campaign"
                className="flex-1 block w-full min-w-0 rounded-none rounded-r-xl py-3 px-4 border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-slate-800 bg-slate-50"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-3">
            <Shield className="h-5 w-5 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {result && (
          <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wider mb-3">Your short link is ready</h3>
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <a href={result.shortUrl} target="_blank" rel="noreferrer" className="text-2xl font-bold text-blue-600 hover:text-blue-800 transition-colors break-all">
                {result.shortUrl}
              </a>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-blue-200 rounded-lg shadow-sm hover:bg-blue-50 hover:border-blue-300 transition-all text-blue-700 font-medium w-full sm:w-auto justify-center"
              >
                {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="mt-4 text-sm text-slate-500 flex items-center gap-2">
              <ArrowRight size={14} /> Points to: <span className="truncate block max-w-full">{result.originalUrl}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Zap size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Lightning Fast</h3>
          <p className="text-slate-600 text-sm leading-relaxed">Redirects powered by Redis caching to ensure users reach their destination instantly.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <BarChart3 size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Deep Analytics</h3>
          <p className="text-slate-600 text-sm leading-relaxed">Track clicks over time with our asynchronous analytics processing pipeline.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Shield size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Reliable</h3>
          <p className="text-slate-600 text-sm leading-relaxed">Built with robust Base62 encoding and comprehensive collision detection.</p>
        </div>
      </div>
    </div>
  );
}
