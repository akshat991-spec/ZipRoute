import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Activity, Calendar, Globe, MousePointerClick } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_BASE = 'http://localhost:5000/api';

export default function AnalyticsPage() {
  const { code: urlCode } = useParams();
  const navigate = useNavigate();
  const [codeInput, setCodeInput] = useState(urlCode || '');
  const [loading, setLoading] = useState(!!urlCode);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  const fetchAnalytics = async (code: string) => {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await axios.get(`${API_BASE}/analytics/${code}`);
      
      // Format chart data
      const chartData = res.data.clicksByDate.map((item: any) => ({
        date: new Date(item.date).toLocaleDateString(),
        clicks: parseInt(item.count, 10)
      }));

      setData({
        ...res.data,
        chartData
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlCode) {
      fetchAnalytics(urlCode);
    }
  }, [urlCode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (codeInput) {
      navigate(`/analytics/${codeInput}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-3">Link Analytics</h1>
        <p className="text-slate-600">Track performance and see how your links are being used.</p>
      </div>

      <div className="max-w-xl mx-auto mb-12">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Enter short code (e.g. 7XyZ2p)"
              className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-slate-800 font-medium"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-70"
          >
            {loading ? 'Searching...' : 'Analyze'}
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-center font-medium max-w-xl mx-auto">
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">/{data.url.id}</h2>
                <a href={data.url.originalUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm truncate block max-w-lg">
                  {data.url.originalUrl}
                </a>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Created</div>
                <div className="text-sm text-slate-700">{new Date(data.url.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <MousePointerClick size={24} />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-500 mb-1">Total Clicks</div>
                <div className="text-3xl font-extrabold text-slate-900">{data.totalClicks}</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Activity size={24} />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-500 mb-1">Status</div>
                <div className="text-lg font-bold text-green-600 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 block"></span> Active
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Globe size={24} />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-500 mb-1">Unique Visitors</div>
                <div className="text-lg font-bold text-slate-900">Tracked in DB</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Calendar className="text-slate-400" size={20} /> Clicks Over Time
            </h3>
            
            {data.chartData && data.chartData.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="clicks" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorClicks)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                <Activity size={48} className="mb-4 opacity-20" />
                <p>No click data available yet.</p>
                <p className="text-sm">Share your link to see statistics here.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
