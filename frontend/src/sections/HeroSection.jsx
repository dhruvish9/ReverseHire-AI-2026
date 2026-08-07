import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, CheckCircle2, Star, Users, Play, ShieldCheck, Award, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa';

const HeroSection = ({ onOpenDemo }) => {
  const navigate = useNavigate();
  return (
    <section id="home" className="relative pt-36 pb-24 md:pt-44 md:pb-32 overflow-hidden">
      {/* Aurora Background Glows */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-accent-purple/20 rounded-full blur-3xl pointer-events-none animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
      <div className="absolute -bottom-10 left-1/3 w-[600px] h-[300px] bg-accent-cyan/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hero Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 space-y-8 text-center lg:text-left"
          >
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-dark-card/90 border border-primary-500/40 text-xs font-semibold text-primary-300 shadow-xl backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-primary-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Next-Gen Reverse Hiring Platform Powered by ReverseHire AI</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-none text-white">
              Stop Applying. <br />
              <span className="gradient-text">Start Getting Discovered.</span>
            </h1>

            {/* Description */}
            <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Why send hundreds of resumes into job portal black holes? Create a verified AI talent profile, connect GitHub, get your <span className="text-white font-semibold">Career Intelligence Score</span>, We instantly match your unique skills, experience, and career goals with opportunities that truly align with your value. Skip the endless job board applications and let your next big career move find you.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => navigate('/signup')}
                className="btn-primary w-full sm:w-auto text-base !px-8 !py-4 font-bold flex items-center justify-center gap-2.5 shadow-xl shadow-primary-500/30 hover:scale-105"
              >
                <span>Get Discoverable Free</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button
                onClick={onOpenDemo}
                className="btn-secondary w-full sm:w-auto text-base !px-7 !py-4 font-semibold flex items-center justify-center gap-2.5 border-primary-500/30 hover:border-primary-500/80"
              >
                <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
                <span>Watch AI Demo</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 border-t border-dark-border/60 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-medium text-gray-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero spam or blind applications</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary-400" />
                <span>Verified recruiter interview requests</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-accent-purple" />
                <span>99.2% ATS parsing accuracy</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Animated AI Dashboard Preview & Floating Cards */}
          <div className="lg:col-span-5 relative">
            
            {/* Main Interactive Dashboard Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative z-20 glass-panel p-6 space-y-6 overflow-hidden group hover:border-primary-500/80 transition-all duration-500"
            >
              {/* Top Window Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-dark-border">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-xs font-mono text-gray-400 ml-2">reversehire.ai/dashboard</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Discoverable
                </span>
              </div>

              {/* Candidate Preview Header */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 via-accent-purple to-accent-cyan flex items-center justify-center text-2xl font-black text-white shadow-lg">
                    T
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-1 bg-dark-card rounded-full border border-dark-border text-emerald-400">
                    <ShieldCheck className="w-4 h-4 fill-emerald-500/20" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white">Test</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 font-semibold">Top 1%</span>
                  </div>
                  <p className="text-xs text-gray-400 font-medium">Principal AI & LLM Systems Architect</p>
                  <p className="text-[11px] text-gray-500 flex items-center gap-2 mt-0.5">
                    <span>Ahmedabad, Gujarat</span> • <span className="text-emerald-400 font-semibold">3-5 years</span>
                  </p>
                </div>
              </div>

              {/* AI Scores Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-dark-bg/80 border border-dark-border hover:border-primary-500/40 transition-colors">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>Career Intelligence</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white">99<span className="text-xs text-gray-500">/100</span></span>
                    <span className="text-[10px] text-emerald-400 font-bold">+4 pts this week</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-dark-bg/80 border border-dark-border hover:border-primary-500/40 transition-colors">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>ATS Optimization</span>
                    <Award className="w-3.5 h-3.5 text-primary-400" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white">98<span className="text-xs text-gray-500">%</span></span>
                    <span className="text-[10px] text-primary-400 font-bold">12 keywords</span>
                  </div>
                </div>
              </div>

              {/* Skills Tags */}
              <div>
                <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Verified AI Taxonomy Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {['PyTorch', 'LangChain', 'TypeScript', 'Next.js', 'Docker', 'Scikit-learn', 'AWS', 'PostgreSQL'].map((sk) => (
                    <span key={sk} className="px-2.5 py-1 rounded-lg bg-primary-500/10 border border-primary-500/30 text-primary-300 text-xs font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Live Interview Invitation Alert */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-accent-purple/20 via-primary-600/20 to-accent-cyan/20 border border-primary-500/50 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white font-bold text-sm">
                    🚀
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Interview Invitation from OpenAI</p>
                    <p className="text-[10px] text-gray-300">Role: Staff Research Engineer • Direct message</p>
                  </div>
                </div>
                <button
                  onClick={onOpenDemo}
                  className="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  Accept
                </button>
              </div>
            </motion.div>

            {/* Floating Card 1: GitHub Stats */}
            <motion.div
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-10 -right-8 z-30 hidden sm:flex items-center gap-3 p-3.5 glass-card border-primary-500/60 max-w-[220px]"
            >
              <div className="p-2.5 rounded-xl bg-primary-500/20 text-primary-400">
                <FaGithub className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1">
                  <span>420 Stars</span>
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                </p>
                <p className="text-[10px] text-gray-400">Verified GitHub Activity</p>
              </div>
            </motion.div>

            {/* Floating Card 2: Recruiter Match */}
            <motion.div
              animate={{ y: [8, -8, 8] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-8 -left-8 z-30 hidden sm:flex items-center gap-3 p-3.5 glass-card border-emerald-500/60 max-w-[240px]"
            >
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">99% Semantic Match</p>
                <p className="text-[10px] text-emerald-300 font-semibold">Ranked #1 for LLM Architect</p>
              </div>
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
