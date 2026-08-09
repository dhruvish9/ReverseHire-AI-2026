import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Trophy, BrainCircuit, Star, GitBranch, Target, Code2, AlertCircle, ChevronRight, FileText, MessageSquare } from 'lucide-react';
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import { useNavigate } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa';

// Invitations moved to InvitationsPage.jsx

export default function Dashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  const skillData = (profile.skills || []).slice(0, 6).map(skill => ({
    subject: skill,
    A: Math.floor(Math.random() * 40) + 60,
    fullMark: 100,
  }));

  if (skillData.length < 3) {
    skillData.push({ subject: 'Problem Solving', A: 85, fullMark: 100 });
    skillData.push({ subject: 'System Design', A: 75, fullMark: 100 });
    skillData.push({ subject: 'Algorithms', A: 80, fullMark: 100 });
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  // onboarding_completed is returned in the profile.user nested object from the backend
  const isOnboardingComplete = profile.onboarding_completed || profile.user?.onboarding_completed;

  const profileImageUrl = profile?.profile_picture 
    ? `http://localhost:8000${profile.profile_picture}` 
    : profile?.avatar_url;

  return (
    <DashboardLayout>
      {showBanner && !isOnboardingComplete && (
        <div className="mb-8">
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
              <p className="text-amber-100 text-sm font-medium">
                Your AI Talent Profile is incomplete. Complete your profile to activate your Career Roadmap and GitHub analytics.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
              <button 
                onClick={() => navigate('/onboarding')}
                className="btn-primary py-2 px-4 text-sm w-full sm:w-auto"
              >
                Complete Profile
              </button>
              <button 
                onClick={() => setShowBanner(false)}
                className="p-2 text-amber-500 hover:bg-amber-500/20 rounded-lg transition-colors"
              >
                <AlertCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}


      <motion.div variants={containerVariants} initial="hidden" animate={mounted ? "show" : "hidden"} className="space-y-8">
        
        {/* Header Profile Summary */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6 glass-panel p-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple p-1 shadow-premium-glow">
              <div className="w-full h-full rounded-full bg-dark-card flex items-center justify-center text-3xl font-black text-white overflow-hidden">
                {profileImageUrl ? (
                  <img src={profileImageUrl} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  profile.first_name?.[0] || user?.email?.[0]?.toUpperCase()
                )}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-black text-white">{profile.first_name} {profile.last_name}</h1>
                {profile.discoverable && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 text-xs font-bold uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Discoverable
                  </span>
                )}
              </div>
              <p className="text-lg text-gray-400 font-medium mt-1">{profile.title}</p>
              <p className="text-sm text-gray-500 mt-1">{[profile.city, profile.country].filter(Boolean).join(', ') || profile.location} • {profile.salary_expectation}</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <div className="text-center p-4 rounded-2xl bg-dark-bg border border-dark-border min-w-[120px]">
              <p className="text-sm text-gray-400 font-semibold mb-1">Match Score</p>
              <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-accent-cyan">
                {profile.match_score > 0 ? `${profile.match_score}%` : 'N/A'}
              </motion.p>
            </div>
            <div className="text-center p-4 rounded-2xl bg-dark-bg border border-dark-border min-w-[120px]">
              <p className="text-sm text-gray-400 font-semibold mb-1">ATS Score</p>
              <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }} className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-accent-cyan">
                {profile.ats_score > 0 ? `${profile.ats_score}%` : 'N/A'}
              </motion.p>
              {(!profile.ats_score || profile.ats_score === 0) && (
                <button onClick={() => navigate('/resume-analyzer')} className="text-xs text-primary-400 hover:text-primary-300 mt-2 block w-full">
                  Upload Resume
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button onClick={() => navigate('/resume-analyzer')} className="glass-card p-4 flex flex-col items-center justify-center gap-3 hover:border-primary-500 transition-colors group">
            <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6" />
            </div>
            <span className="font-semibold text-sm">Analyze Resume</span>
          </button>
          <button onClick={() => navigate('/career-intelligence')} className="glass-card p-4 flex flex-col items-center justify-center gap-3 hover:border-accent-cyan transition-colors group">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <span className="font-semibold text-sm">Career Intel</span>
          </button>
          <button onClick={() => navigate('/interview-prep')} className="glass-card p-4 flex flex-col items-center justify-center gap-3 hover:border-emerald-500 transition-colors group">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6" />
            </div>
            <span className="font-semibold text-sm">Interview Prep</span>
          </button>
          <button onClick={() => navigate('/career-copilot')} className="glass-card p-4 flex flex-col items-center justify-center gap-3 hover:border-accent-purple transition-colors group">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <span className="font-semibold text-sm">AI Copilot</span>
          </button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            <motion.div variants={itemVariants} className="glass-panel p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gray-800 text-white">
                    <FaGithub className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">GitHub Intelligence</h2>
                </div>
              </div>
              
              {!profile.github_url || profile.github_url === 'https://github.com/reversehire-ai' ? (
                <div className="p-6 rounded-2xl border border-dashed border-gray-600 flex flex-col items-center justify-center text-center">
                  <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
                  <p className="text-amber-400 font-semibold">GitHub not connected</p>
                  <p className="text-sm text-gray-400 mt-1">Connect your GitHub to boost your Career Score</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-dark-bg border border-dark-border hover:border-gray-600 transition-colors">
                    <p className="text-gray-400 text-sm font-semibold flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-400" /> Total Stars
                    </p>
                    <p className="text-3xl font-black text-white mt-2">{profile.github_stars}</p>
                  </div>
                  <div className="p-5 rounded-2xl bg-dark-bg border border-dark-border hover:border-gray-600 transition-colors">
                    <p className="text-gray-400 text-sm font-semibold flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-emerald-400" /> Repositories
                    </p>
                    <p className="text-3xl font-black text-white mt-2">{profile.github_repos}</p>
                  </div>
                  <div className="p-5 rounded-2xl bg-dark-bg border border-dark-border hover:border-gray-600 transition-colors">
                    <p className="text-gray-400 text-sm font-semibold flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-primary-400" /> Top Languages
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {profile.github_languages?.length > 0 ? (
                        profile.github_languages.map((lang, idx) => {
                          const langName = typeof lang === 'string' ? lang : lang.name;
                          return (
                            <span key={langName || idx} className="text-xs font-bold px-2 py-1 bg-white/5 rounded text-gray-300">
                              {langName}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-xs text-gray-500 font-semibold px-1 py-1">None found</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div variants={itemVariants} className="glass-panel p-8">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-dark-border">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white shadow-lg shadow-primary-500/20">
                  <BrainCircuit className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-white">Reverse Hire AI Career Roadmap</h2>
              </div>
              <div className="prose prose-invert max-w-none">
                {profile.ai_recommendations && profile.ai_recommendations.description ? (
                  <>
                    <p className="text-gray-300 leading-relaxed text-lg font-medium border-l-4 border-accent-purple pl-4">
                      {profile.ai_recommendations.description}
                    </p>
                    <p className="text-gray-400 mt-4 leading-relaxed">
                      {profile.ai_recommendations.experience_insights}
                    </p>
                    
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                        <h4 className="text-rose-400 font-bold mb-3 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> Areas to Improve
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-300">
                          {profile.ai_recommendations.improvements_needed?.map((item, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span className="text-rose-400 mt-0.5">•</span> 
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                        <h4 className="text-emerald-400 font-bold mb-3 flex items-center gap-2">
                          <Target className="w-4 h-4" /> Actionable Next Steps
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-300">
                          {profile.ai_recommendations.recommendations?.map((item, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span className="text-emerald-400 mt-0.5">→</span> 
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-gray-300 leading-relaxed">
                    Based on your resume and GitHub profile, our models categorize you as a highly promising <strong>{profile.title || profile.desired_job_role}</strong>. Your ATS match rate of {profile.ats_score}% indicates strong foundational skills. Visit the Career Intelligence page for full analysis.
                  </p>
                )}
              </div>
            </motion.div>
          </div>

          <div className="space-y-8">
            <motion.div variants={itemVariants} className="glass-panel p-6">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Skill Vector
              </h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Candidate" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.skills?.slice(0, 8).map(skill => (
                  <span key={skill} className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-dark-bg border border-dark-border text-gray-300">
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

        </div>
      </motion.div>
    </DashboardLayout>
  );
}
