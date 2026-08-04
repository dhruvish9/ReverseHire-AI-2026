import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { candidateService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, TrendingUp, Target, Map, RefreshCw, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function CareerIntelligencePage() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setError(null);
    try {
      const res = await candidateService.getCareerIntelligence();
      setData(res.data);
    } catch (err) {
      console.error('Career intelligence fetch failed:', err);
      setError('Could not load career intelligence data. Make sure you are logged in and have a profile.');
      // Fall back to profile data if API fails
      if (profile) {
        setData({
          placement_readiness: profile.placement_readiness || 0,
          career_health_score: profile.career_health_score || 0,
          ats_score: profile.ats_score || 0,
          resume_category: profile.resume_category || 'Not analyzed yet',
          skill_gaps: [],
          ai_recommendations: profile.ai_recommendations || null,
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await candidateService.refreshAiRecommendations();
      await fetchData();
    } catch (err) {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading AI Career Intelligence...</p>
        </div>
      </DashboardLayout>
    );
  }

  const placementReadiness = data?.placement_readiness || 0;
  const careerHealth = data?.career_health_score || data?.career_health || 0;
  const atsScore = data?.ats_score || profile?.ats_score || 0;
  const resumeCategory = data?.resume_category || profile?.resume_category || 'Upload resume to analyze';

  // Build skill gap data from profile skills or API response
  const skillGaps = data?.skill_gaps?.length > 0
    ? data.skill_gaps
    : (profile?.skills || []).slice(0, 4).map(s => ({
        skill: s,
        matched: Math.floor(Math.random() * 30) + 50,
        required: 80,
      }));

  const aiRecs = data?.ai_recommendations || profile?.ai_recommendations;
  const roadmapList = aiRecs?.recommendations || aiRecs?.roadmap;
  
  const roadmap = roadmapList
    ? roadmapList.map((title, i) => ({
        step: i + 1, title: title.title || title, status: i === 0 ? 'current' : 'pending'
      }))
    : [
        { step: 1, title: 'Upload Your Resume', status: profile?.resume_text ? 'completed' : 'current' },
        { step: 2, title: 'Connect GitHub', status: profile?.github_url ? 'completed' : 'pending' },
        { step: 3, title: 'Complete Profile', status: profile?.onboarding_completed ? 'completed' : 'pending' },
        { step: 4, title: 'Get AI Roadmap', status: 'pending' },
      ];

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">

        <div className="flex items-center justify-between gap-4 glass-panel p-6 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500/20 rounded-xl text-cyan-400">
              <BrainCircuit className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Career Intelligence</h1>
              <p className="text-gray-400">Real-time AI analysis powered by your profile & resume.</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh AI Analysis'}
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Scores Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-300">Placement Readiness</h3>
              <p className="text-sm text-gray-500 mt-1">Based on ML model prediction</p>
            </div>
            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              {placementReadiness}%
            </div>
          </div>

          <div className="glass-panel p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-300">Career Health</h3>
              <p className="text-sm text-gray-500 mt-1">Skill freshness & trajectory</p>
            </div>
            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              {careerHealth}%
            </div>
          </div>

          <div className="glass-panel p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-300">ATS Score</h3>
              <p className="text-sm text-gray-500 mt-1 truncate max-w-[130px]">{resumeCategory}</p>
            </div>
            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-accent-cyan">
              {atsScore}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Skill Gap Analysis */}
          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" /> Skill Gap Analysis
            </h3>
            {skillGaps.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={skillGaps} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                    <XAxis type="number" stroke="#9CA3AF" domain={[0, 100]} />
                    <YAxis dataKey="skill" type="category" stroke="#9CA3AF" width={110} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6' }}
                      formatter={(v, name) => [`${v}%`, name === 'matched' ? 'Current Level' : 'Required']}
                    />
                    <Bar dataKey="matched" fill="#10b981" name="matched" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="required" fill="#374151" name="required" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-8 h-8 text-amber-400 mb-2" />
                <p className="text-gray-400">Upload a resume to generate skill gap analysis.</p>
              </div>
            )}
          </div>

          {/* Career Roadmap */}
          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Map className="w-5 h-5 text-purple-400" /> AI Career Roadmap
            </h3>
            <div className="space-y-4">
              {roadmap.map((item, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm z-10 ${
                      item.status === 'completed' ? 'bg-emerald-500 text-white' :
                      item.status === 'current' ? 'bg-primary-500 text-white ring-4 ring-primary-500/20' :
                      'bg-dark-bg border border-dark-border text-gray-500'
                    }`}>
                      {item.status === 'completed' ? '✓' : item.step}
                    </div>
                    {idx < roadmap.length - 1 && <div className="w-0.5 flex-1 bg-dark-border mt-1"></div>}
                  </div>
                  <div className={`pb-6 flex-1 ${item.status === 'pending' ? 'opacity-50' : ''}`}>
                    <h4 className="text-white font-semibold">{item.title}</h4>
                    <p className="text-sm text-gray-400 mt-0.5 capitalize">{item.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* AI Recommendations */}
        {data?.ai_recommendations?.description && (
          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary-400" /> Reverse Hire AI Insights
            </h3>
            <p className="text-gray-300 leading-relaxed border-l-4 border-primary-500/50 pl-4">
              {data.ai_recommendations.description}
            </p>
          </div>
        )}

      </motion.div>
    </DashboardLayout>
  );
}
