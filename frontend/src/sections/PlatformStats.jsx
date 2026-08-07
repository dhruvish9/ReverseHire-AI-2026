import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Building2, Briefcase, FileSearch, Send, Award, TrendingUp, Loader } from 'lucide-react';
import { profileService } from '../services/api';

const PlatformStats = () => {
  const [data, setData] = useState({
    active_candidates: 0,
    recruiters: 0,
    companies: 0,
    resumes_analysed: 0,
    interviews: 0,
    invitations: 0,
    successful_matches: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await profileService.getLandingStats();
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch landing stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    { label: "Active AI Candidates", value: data.active_candidates, icon: Users, color: "text-primary-400", bg: "bg-primary-500/10", border: "border-primary-500/30" },
    { label: "Verified Recruiters", value: data.recruiters, icon: Briefcase, color: "text-accent-purple", bg: "bg-accent-purple/10", border: "border-accent-purple/30" },
    { label: "Partner Companies", value: data.companies, icon: Building2, color: "text-accent-cyan", bg: "bg-accent-cyan/10", border: "border-accent-cyan/30" },
    { label: "AI Resume Analyses", value: data.resumes_analysed, icon: FileSearch, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" },
    { label: "Interview Invitations", value: data.interviews + data.invitations, icon: Send, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
    { label: "Successful Matches", value: data.successful_matches, icon: Award, color: "text-accent-pink", bg: "bg-accent-pink/10", border: "border-accent-pink/30" },
  ];

  return (
    <section className="relative py-20 bg-dark-card/40 border-y border-dark-border/80 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-gradient-radial from-primary-500/5 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-xs font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Platform Scale & Growth</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Trusted by the <span className="gradient-text">World's Best AI Talent</span>
          </h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            Real-time talent intelligence powered by ReverseHire AI's advanced algorithms, connecting top engineers with leading companies for faster discovery and better matches.
          </p>
        </div>

        {/* Counters Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className={`p-5 rounded-2xl bg-dark-bg/80 border ${stat.border} backdrop-blur-md shadow-lg flex flex-col items-center text-center space-y-3 group`}
              >
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  {loading ? (
                    <div className="h-8 w-16 bg-white/10 animate-pulse rounded mx-auto mb-1" />
                  ) : (
                    <span className="text-2xl sm:text-3xl font-black text-white tracking-tight block">
                      {stat.value}
                    </span>
                  )}
                  <span className="text-xs font-medium text-gray-400 mt-1 block">
                    {stat.label}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PlatformStats;
