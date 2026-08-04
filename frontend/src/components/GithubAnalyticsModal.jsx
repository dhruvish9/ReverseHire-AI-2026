import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import api from '../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function GithubAnalyticsModal({ candidateId, candidateName, onClose }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (candidateId) {
      fetchAnalytics();
    }
  }, [candidateId]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/candidates/${candidateId}/github-analytics/`);
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch github analytics', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

  // Helper to render heatmap (30 days)
  const renderHeatmap = (heatmapData) => {
    return (
      <div className="flex gap-1">
        {heatmapData.map((day, idx) => {
          let bgColor = 'bg-dark-bg border border-dark-border';
          if (day.count > 0 && day.count <= 2) bgColor = 'bg-green-900 border border-green-800';
          if (day.count > 2 && day.count <= 5) bgColor = 'bg-green-700 border border-green-600';
          if (day.count > 5) bgColor = 'bg-green-500 border border-green-400';
          
          return (
            <div 
              key={idx} 
              className={`w-4 h-4 rounded-sm ${bgColor} transition-colors hover:border-white`}
              title={`${day.count} contributions on ${day.date}`}
            />
          );
        })}
      </div>
    );
  };

  if (!candidateId) return null;

  return (
    <Modal isOpen={!!candidateId} onClose={onClose} title={`GitHub Analytics - ${candidateName}`} maxWidth="max-w-6xl">
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : data ? (
        <div className="space-y-6">
          
          {/* Top Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-dark-card border border-dark-border p-4 rounded-xl text-center">
              <span className="text-gray-400 text-sm">Repositories</span>
              <p className="text-3xl font-bold text-white mt-1">{data.stats.repos}</p>
            </div>
            <div className="bg-dark-card border border-dark-border p-4 rounded-xl text-center">
              <span className="text-gray-400 text-sm">Total Stars</span>
              <p className="text-3xl font-bold text-yellow-400 mt-1">{data.stats.stars}</p>
            </div>
            <div className="bg-dark-card border border-dark-border p-4 rounded-xl text-center">
              <span className="text-gray-400 text-sm">Followers</span>
              <p className="text-3xl font-bold text-blue-400 mt-1">{data.stats.followers}</p>
            </div>
            <div className="bg-dark-card border border-dark-border p-4 rounded-xl text-center">
              <span className="text-gray-400 text-sm">Commits (1 YR)</span>
              <p className="text-3xl font-bold text-green-400 mt-1">{data.stats.commits_last_year}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Main Graphs (Left Col spans 2) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Contribution Calendar Heatmap */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl overflow-x-auto">
                <h3 className="text-lg font-bold text-white mb-4">Contribution Calendar (Last 30 Days)</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500">Less</span>
                  {renderHeatmap(data.heatmap)}
                  <span className="text-xs text-gray-500">More</span>
                </div>
              </div>

              {/* Repository Growth */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4">Repository Growth (Last 12 Months)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.growth_chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRepos" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 12}} />
                      <YAxis stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 12}} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area type="monotone" dataKey="repos" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRepos)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pinned Repositories */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4">Top Pinned Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.pinned_repos.map((repo, idx) => (
                    <div key={idx} className="bg-dark-bg border border-dark-border p-4 rounded-lg hover:border-primary-500/50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="text-primary-400 font-bold">{repo.name}</h4>
                        <div className="flex items-center text-gray-400 text-sm">
                          <svg className="w-4 h-4 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 24 24"><path d="M12 17.27l4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z"/></svg>
                          {repo.stars}
                        </div>
                      </div>
                      <p className="text-gray-400 text-sm">{repo.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column */}
            <div className="space-y-6">
              
              {/* Most Used Languages */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl flex flex-col">
                <h3 className="text-lg font-bold text-white mb-4">Most Used Languages</h3>
                <div className="h-64 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.languages_chart}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {data.languages_chart.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  {data.activity_feed.map((act, idx) => (
                    <div key={idx} className="flex flex-col border-l-2 border-dark-border pl-4 pb-1">
                      <span className="text-xs text-primary-500 font-bold uppercase tracking-wider mb-1">{act.type} • {act.repo}</span>
                      <p className="text-sm text-gray-300">{act.msg}</p>
                      <span className="text-xs text-gray-500 mt-1">{act.time}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500 py-12">Failed to load analytics.</div>
      )}
    </Modal>
  );
}
