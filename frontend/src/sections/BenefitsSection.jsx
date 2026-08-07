import React from 'react';
import { motion } from 'framer-motion';
import { UserCheck, ShieldCheck, DollarSign, Send, Building, Cpu, Zap, Award, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BenefitsSection = () => {
  const navigate = useNavigate();
  const candidateBenefits = [
    { title: "Zero Cover Letters", desc: "Never write another generic cover letter or fill out a Workday form ever again.", icon: UserCheck },
    { title: "Upfront Compensation", desc: "Every interview invite includes guaranteed salary minimums before you respond.", icon: DollarSign },
    { title: "Verified Code Graphs", desc: "Recruiters see your actual GitHub code quality and architecture skills, not buzzwords.", icon: ShieldCheck },
    { title: "Direct VP Messages", desc: "Skip junior recruiters and chat directly with Engineering VPs and AI Founders.", icon: Send },
  ];

  const recruiterBenefits = [
    { title: "Pre-Screened Talent", desc: "14,800+ top engineers already vetted by our Python NLP taxonomy models.", icon: Building },
    { title: "99% Semantic Accuracy", desc: "Stop sifting through 10,000 unqualified resumes. Get top 5 ranked matches instantly.", icon: Cpu },
    { title: "Cosine Vector Search", desc: "Search with natural language like 'Need an LLM engineer who scaled ray clusters'.", icon: Zap },
    { title: "10x Faster Closing", desc: "Reduce average time-to-hire from 45 days down to 4 days with transparent invites.", icon: Award },
  ];

  return (
    <section className="relative py-24 md:py-32 bg-dark-bg overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-purple/10 border border-accent-purple/30 text-accent-purple text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Dual-Sided Marketplace Value</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Designed for Both <span className="gradient-text">Engineers & Leaders</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Whether you are a world-class candidate seeking your next breakthrough role or an engineering VP scaling a high-performance team, ReverseHire AI delivers unparalleled advantages.
          </p>
        </div>

        {/* 2-Column Benefits Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* Candidate Benefits */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-primary-500/30">
              <div className="p-3 rounded-2xl bg-primary-500/20 text-primary-400">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white">Why Candidates Love Us</h3>
                <p className="text-xs text-primary-300 font-medium">Reclaim your dignity and let recruiters come to you</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {candidateBenefits.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    className="p-6 rounded-3xl bg-dark-card/60 border border-dark-border/80 hover:border-primary-500/40 transition-colors shadow-lg space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-white text-base">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>

            <button
              onClick={() => navigate('/signup')}
              className="w-full py-4 rounded-2xl bg-primary-500/10 hover:bg-primary-500/20 border border-primary-500/40 text-primary-300 hover:text-white font-bold text-sm transition-all shadow-md"
            >
              Create Free Candidate Profile →
            </button>
          </div>

          {/* Recruiter Benefits */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-accent-purple/30">
              <div className="p-3 rounded-2xl bg-accent-purple/20 text-accent-purple">
                <Building className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white">Why Recruiters Prefer Us</h3>
                <p className="text-xs text-accent-purple font-medium">Hire pre-vetted senior engineering talent 10x faster</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recruiterBenefits.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    className="p-6 rounded-3xl bg-dark-card/60 border border-dark-border/80 hover:border-accent-purple/40 transition-colors shadow-lg space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-accent-purple/10 text-accent-purple flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-white text-base">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>

            <button
              onClick={() => navigate('/signup')}
              className="w-full py-4 rounded-2xl bg-accent-purple/10 hover:bg-accent-purple/20 border border-accent-purple/40 text-accent-purple hover:text-white font-bold text-sm transition-all shadow-md"
            >
              Request Enterprise Recruiter Access →
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};

export default BenefitsSection;
