import React from 'react';
import { motion } from 'framer-motion';
import { XCircle, CheckCircle2, Zap, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const WhyReverseHire = () => {
  const navigate = useNavigate();
  const comparison = [
    {
      feature: "Application Process",
      traditional: "Endless manual form filling & tailoring cover letters for every job.",
      reverse: "Create one smart AI profile. You never fill out a job application again.",
      highlight: true
    },
    {
      feature: "Recruiter Interaction",
      traditional: "Ghosted 95% of the time by automated keyword filters.",
      reverse: "Recruiters send you direct, pre-screened interview requests with salary details.",
      highlight: true
    },
    {
      feature: "Skill Verification",
      traditional: "Static 1-page PDF resumes that fail to show code quality.",
      reverse: "Real-time GitHub activity parsing and Scikit-learn NLP taxonomy verification.",
      highlight: false
    },
    {
      feature: "Time to First Interview",
      traditional: "Average 3 to 6 weeks of waiting and follow-up emails.",
      reverse: "Average 48 hours from becoming discoverable to first invite.",
      highlight: true
    },
    {
      feature: "Salary Transparency",
      traditional: "Hidden budgets; salary only revealed after 4 rounds of interviews.",
      reverse: "Upfront salary expectations matched automatically by AI before contact.",
      highlight: false
    }
  ];

  return (
    <section id="why-us" className="relative py-24 md:py-32 overflow-hidden">
      {/* Glow mesh */}
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-accent-purple/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-purple/10 border border-accent-purple/30 text-accent-purple text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>The Paradigm Shift in Tech Hiring</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Why <span className="gradient-text">Reverse Hiring</span> is the Future
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Traditional job portals were built in the 1990s. They force top engineers to beg for attention. ReverseHire AI uses Python NLP and machine learning to invert the talent funnel.
          </p>
        </div>

        {/* Comparison Cards / Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Traditional Portal Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-dark-card/60 border border-rose-500/20 space-y-6 backdrop-blur-md"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-dark-border">
              <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Traditional Job Portals</h3>
                <p className="text-xs text-rose-400 font-semibold">LinkedIn, Indeed, ZipRecruiter</p>
              </div>
            </div>

            <div className="space-y-6">
              {comparison.map((item) => (
                <div key={item.feature} className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.feature}</span>
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-dark-bg/60 border border-dark-border/60 text-sm text-gray-300">
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <span>{item.traditional}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ReverseHire AI Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-dark-card via-primary-900/20 to-dark-card border-2 border-primary-500/60 shadow-2xl shadow-primary-500/10 space-y-6 relative overflow-hidden"
          >
            {/* Top glow badge */}
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-primary-500 text-white font-extrabold text-xs rounded-bl-2xl uppercase tracking-wider shadow-lg">
              Recommended
            </div>

            <div className="flex items-center gap-3 pb-4 border-b border-primary-500/30">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-cyan text-white shadow-md shadow-primary-500/30">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>ReverseHire AI</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/40">2.0</span>
                </h3>
                <p className="text-xs text-primary-300 font-semibold">AI Talent Intelligence Platform</p>
              </div>
            </div>

            <div className="space-y-6">
              {comparison.map((item) => (
                <div key={item.feature} className="space-y-1.5">
                  <span className="text-xs font-bold text-primary-300 uppercase tracking-wider">{item.feature}</span>
                  <div className={`flex items-start gap-3 p-3.5 rounded-2xl border text-sm text-white transition-all ${
                    item.highlight
                      ? 'bg-primary-500/15 border-primary-500/50 shadow-md shadow-primary-500/10'
                      : 'bg-dark-bg/80 border-dark-border'
                  }`}>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="font-medium">{item.reverse}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <button
                onClick={() => navigate('/signup')}
                className="btn-primary w-full py-4 font-bold text-base shadow-xl flex items-center justify-center gap-2"
              >
                <span>Experience Reverse Hiring Now</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
};

export default WhyReverseHire;
