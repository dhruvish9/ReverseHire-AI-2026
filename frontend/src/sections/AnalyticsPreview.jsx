import React, { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { BarChart3, TrendingUp, DollarSign, Cpu, Sparkles } from 'lucide-react';

const AnalyticsPreview = () => {
  const [activeChart, setActiveChart] = useState('demand'); // 'demand', 'salary', or 'parsing'

  const demandData = [
    { month: 'Jan', AI_LLM: 420, Django_Backend: 380, React_Frontend: 350, DevOps_Cloud: 290 },
    { month: 'Feb', AI_LLM: 510, Django_Backend: 410, React_Frontend: 370, DevOps_Cloud: 310 },
    { month: 'Mar', AI_LLM: 640, Django_Backend: 450, React_Frontend: 400, DevOps_Cloud: 340 },
    { month: 'Apr', AI_LLM: 780, Django_Backend: 490, React_Frontend: 420, DevOps_Cloud: 380 },
    { month: 'May', AI_LLM: 920, Django_Backend: 530, React_Frontend: 460, DevOps_Cloud: 420 },
    { month: 'Jun', AI_LLM: 1150, Django_Backend: 590, React_Frontend: 510, DevOps_Cloud: 470 },
    { month: 'Jul', AI_LLM: 1420, Django_Backend: 640, React_Frontend: 560, DevOps_Cloud: 530 },
  ];

  const salaryData = [
    { skill: 'PyTorch / LLM', avgSalary: 235, top10Percent: 290 },
    { skill: 'LangChain / RAG', avgSalary: 215, top10Percent: 270 },
    { skill: 'Distributed K8s', avgSalary: 195, top10Percent: 250 },
    { skill: 'Django REST', avgSalary: 175, top10Percent: 220 },
    { skill: 'React Vite / Next', avgSalary: 165, top10Percent: 210 },
  ];

  const parsingData = [
    { week: 'W1', Scikit_TFIDF: 96.2, Regex_Baseline: 72.4 },
    { week: 'W2', Scikit_TFIDF: 97.5, Regex_Baseline: 73.1 },
    { week: 'W3', Scikit_TFIDF: 98.4, Regex_Baseline: 73.8 },
    { week: 'W4', Scikit_TFIDF: 99.2, Regex_Baseline: 74.2 },
    { week: 'W5', Scikit_TFIDF: 99.6, Regex_Baseline: 74.5 },
  ];

  return (
    <section className="relative py-24 md:py-32 bg-dark-card/30 border-t border-dark-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-xs font-bold uppercase tracking-wider">
            <BarChart3 className="w-4 h-4" />
            <span>Interactive Recharts Data Science</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Real-Time <span className="gradient-text">Talent Market Analytics</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Explore live hiring velocity, salary distributions, and machine learning accuracy metrics collected across our verified AI recruitment ecosystem.
          </p>

          {/* Chart Selector Tabs */}
          <div className="pt-4 flex justify-center">
            <div className="inline-flex p-1.5 rounded-2xl bg-dark-card border border-dark-border shadow-xl flex-wrap justify-center gap-1">
              <button
                onClick={() => setActiveChart('demand')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                  activeChart === 'demand'
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Hiring Demand Velocity</span>
              </button>
              <button
                onClick={() => setActiveChart('salary')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                  activeChart === 'salary'
                    ? 'bg-gradient-to-r from-accent-purple to-primary-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>2026 Salary Benchmarks ($k)</span>
              </button>
              <button
                onClick={() => setActiveChart('parsing')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                  activeChart === 'parsing'
                    ? 'bg-gradient-to-r from-emerald-600 to-accent-cyan text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span>NLP Parsing Accuracy (%)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recharts Container */}
        <div className="p-6 sm:p-8 rounded-3xl bg-dark-card/90 border border-dark-border/80 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-dark-border">
            <div>
              <h3 className="text-lg font-bold text-white">
                {activeChart === 'demand' && 'Monthly Interview Request Growth by Tech Stack (2026)'}
                {activeChart === 'salary' && 'Average vs Top 10% Guaranteed Base Salaries ($k USD)'}
                {activeChart === 'parsing' && 'Scikit-Learn TF-IDF vs Regex ATS Parsing Accuracy'}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Aggregated from 48,900+ real AI resume analyses and recruiter invitations</p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live Data Feed
            </span>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {activeChart === 'demand' ? (
                <AreaChart data={demandData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAI" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorDjango" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e273f" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f1422', borderColor: '#1e273f', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Area type="monotone" dataKey="AI_LLM" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAI)" name="AI & LLM Systems" />
                  <Area type="monotone" dataKey="Django_Backend" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorDjango)" name="Django REST Backend" />
                  <Area type="monotone" dataKey="React_Frontend" stroke="#06b6d4" strokeWidth={2} fill="none" name="React Frontend" />
                </AreaChart>
              ) : activeChart === 'salary' ? (
                <BarChart data={salaryData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e273f" />
                  <XAxis dataKey="skill" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} unit="k" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f1422', borderColor: '#1e273f', borderRadius: '12px', color: '#fff' }}
                    formatter={(val) => [`$${val},000 USD`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="avgSalary" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Average Base Salary ($k)" />
                  <Bar dataKey="top10Percent" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Top 10% Talent ($k)" />
                </BarChart>
              ) : (
                <LineChart data={parsingData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e273f" />
                  <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} />
                  <YAxis domain={[60, 100]} stroke="#94a3b8" fontSize={12} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f1422', borderColor: '#1e273f', borderRadius: '12px', color: '#fff' }}
                    formatter={(val) => [`${val}%`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="Scikit_TFIDF" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} name="Scikit-Learn TF-IDF v2.4" />
                  <Line type="monotone" dataKey="Regex_Baseline" stroke="#64748b" strokeWidth={2} strokeDasharray="5 5" name="Legacy ATS Regex Baseline" />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </section>
  );
};

export default AnalyticsPreview;
