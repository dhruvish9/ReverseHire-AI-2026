import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, UserPlus, Building2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FinalCTA = () => {
  const navigate = useNavigate();
  return (
    <section className="relative py-24 md:py-32 bg-dark-bg overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative glass-panel border-primary-500/50 p-8 sm:p-14 md:p-20 text-center overflow-hidden"
        >
          {/* Animated background glows */}
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-500/30 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-accent-cyan/30 rounded-full blur-3xl pointer-events-none animate-pulse-glow" style={{ animationDelay: '2s' }} />

          <div className="relative z-10 max-w-4xl mx-auto space-y-8">
            
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/20 border border-primary-500/40 text-primary-300 text-xs font-extrabold uppercase tracking-widest shadow-lg">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Join The Reverse Hiring Revolution</span>
            </div>

            {/* Title */}
            <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-none">
              Stop Applying. <br />
              <span className="gradient-text">Start Getting Discovered.</span>
            </h2>

            {/* Description */}
            <p className="text-lg sm:text-2xl text-gray-200 max-w-2xl mx-auto font-normal leading-relaxed">
              Your career is too valuable for cold job applications. Join 14,800+ top engineers and let recruiters from OpenAI, Stripe, and Vercel compete for your talent today.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4">
              <button
                onClick={() => navigate('/signup')}
                className="btn-primary w-full sm:w-auto text-lg !px-10 !py-5 font-bold flex items-center justify-center gap-3 shadow-2xl shadow-primary-500/40 hover:scale-105"
              >
                <UserPlus className="w-6 h-6" />
                <span>Get Discoverable as Candidate</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => navigate('/signup')}
                className="btn-secondary w-full sm:w-auto text-lg !px-9 !py-5 font-bold flex items-center justify-center gap-3 border-accent-purple/50 hover:border-accent-purple hover:bg-accent-purple/10 text-white"
              >
                <Building2 className="w-6 h-6 text-accent-purple" />
                <span>Request Recruiter Access</span>
              </button>
            </div>

            {/* Trust highlights */}
            <div className="pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm font-semibold text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Free forever for candidates</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary-400" />
                <span>Instant verified GitHub integration</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-cyan" />
                <span>Average 48h to first interview invite</span>
              </div>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
};

export default FinalCTA;
