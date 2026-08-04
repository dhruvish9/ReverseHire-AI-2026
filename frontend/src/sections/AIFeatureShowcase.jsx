import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Award, FileSearch, Code2, Users, TrendingUp, AlertTriangle, MessageSquare, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

const AIFeatureShowcase = ({ onOpenDemo }) => {
  const [selectedFeature, setSelectedFeature] = useState(0);

  const features = [
    {
      title: "AI Resume Analyzer",
      subtitle: "Scikit-Learn TF-IDF Scoring",
      desc: "Our machine learning pipeline evaluates semantic similarity between your experience and 50,000+ senior engineering job descriptions.",
      icon: Cpu,
      color: "from-primary-500 to-accent-cyan",
      span: "lg:col-span-8",
      demoPreview: (
        <div className="p-4 rounded-2xl bg-dark-bg/90 border border-dark-border space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-gray-400 border-b border-dark-border pb-2">
            <span>Model: DRF_TFIDF_v2.4</span>
            <span className="text-emerald-400 font-bold">Accuracy: 99.4%</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between"><span>Semantic Vector Similarity</span><span className="text-white font-bold">0.892 / 1.000</span></div>
            <div className="w-full h-2 bg-dark-card rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary-500 to-accent-cyan w-[89%]" />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-300 rounded border border-emerald-500/30">PyTorch: HIGH</span>
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-300 rounded border border-emerald-500/30">Transformers: HIGH</span>
            <span className="px-2 py-0.5 bg-primary-500/10 text-primary-300 rounded border border-primary-500/30">Distributed Systems: OPTIMAL</span>
          </div>
        </div>
      )
    },
    {
      title: "ATS Score Optimization",
      subtitle: "Keyword Density Analysis",
      desc: "Instant breakdown of keyword taxonomy. We highlight missing terms required by Workday and Greenhouse filters.",
      icon: Award,
      color: "from-accent-purple to-primary-600",
      span: "lg:col-span-4",
      demoPreview: (
        <div className="p-4 rounded-2xl bg-dark-bg/90 border border-dark-border flex flex-col items-center justify-center text-center space-y-2">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path className="text-dark-border" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className="text-primary-500" strokeDasharray="96, 100" strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <span className="absolute text-2xl font-black text-white">96<span className="text-xs text-gray-500">%</span></span>
          </div>
          <span className="text-xs font-bold text-emerald-400">ATS Optimized for Tier-1 Tech</span>
        </div>
      )
    },
    {
      title: "Verified GitHub Integration",
      subtitle: "Commit Density & Star Quality",
      desc: "Don't just claim you know Python or React. Our OAuth integration pulls real commit histories and repository star counts.",
      icon: FaGithub,
      color: "from-amber-500 to-rose-500",
      span: "lg:col-span-4",
      demoPreview: (
        <div className="p-4 rounded-2xl bg-dark-bg/90 border border-dark-border space-y-2">
          <div className="flex items-center gap-2">
            <FaGithub className="w-5 h-5 text-white" />
            <span className="text-xs font-bold text-white">github.com/alex-ai</span>
          </div>
          <div className="grid grid-cols-7 gap-1 pt-1">
            {Array.from({ length: 21 }).map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-sm ${i % 3 === 0 ? 'bg-emerald-500' : i % 2 === 0 ? 'bg-emerald-700' : 'bg-dark-border'}`} />
            ))}
          </div>
          <p className="text-[10px] text-gray-400">1,420 contributions in the last year</p>
        </div>
      )
    },
    {
      title: "Semantic Recruiter Matching",
      subtitle: "Cosine Similarity Ranking",
      desc: "Recruiters search with natural language like 'Need an ML engineer who scaled Kubernetes clusters'. Our AI matches exact semantic intent.",
      icon: Users,
      color: "from-emerald-500 to-accent-cyan",
      span: "lg:col-span-8",
      demoPreview: (
        <div className="p-4 rounded-2xl bg-dark-bg/90 border border-dark-border space-y-2.5 text-xs">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-primary-500/10 border border-primary-500/30 text-primary-300">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="truncate font-semibold">Query: "Senior DRF engineer with OpenAI LangChain experience"</span>
          </div>
          <div className="space-y-1.5">
            <div className="p-2 rounded-xl bg-dark-card border border-dark-border flex items-center justify-between">
              <span className="font-bold text-white">#1 Alex Mercer (Principal AI Architect)</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px]">99.2% Match</span>
            </div>
            <div className="p-2 rounded-xl bg-dark-card border border-dark-border flex items-center justify-between">
              <span className="font-bold text-gray-300">#2 Elena Rostova (Senior LLM Engineer)</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px]">97.8% Match</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Career Intelligence Score",
      subtitle: "0-100 Objective Benchmark",
      desc: "Get an objective rating combining your resume ATS parsing, code quality, experience tenure, and salary competitiveness.",
      icon: TrendingUp,
      color: "from-accent-pink to-accent-purple",
      span: "lg:col-span-4"
    },
    {
      title: "Skill Gap Analyzer",
      subtitle: "Actionable Keyword Upskilling",
      desc: "Want to jump from $150k to $250k? Our AI identifies the exact missing technical skills holding back your profile.",
      icon: AlertTriangle,
      color: "from-rose-500 to-amber-500",
      span: "lg:col-span-4"
    },
    {
      title: "AI Career Copilot",
      subtitle: "Interactive Chat Guidance",
      desc: "Chat directly with our AI career assistant to negotiate salaries, optimize interview responses, or rewrite experience bullets.",
      icon: MessageSquare,
      color: "from-primary-600 to-accent-cyan",
      span: "lg:col-span-4"
    },
  ];

  return (
    <section id="features" className="relative py-24 md:py-32 bg-dark-card/30 border-t border-dark-border/80 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary-500/10 via-transparent to-transparent pointer-events-none blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-4 h-4 animate-pulse" />
            <span>AI Tech Stack & Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            World-Class <span className="gradient-text">AI Feature Bento Grid</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Every feature is backed by real Python AI engines, DRF serializers, and reactive React components designed to maximize your talent value.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                onClick={() => setSelectedFeature(idx)}
                className={`${item.span} p-6 sm:p-8 glass-card-interactive flex flex-col justify-between group overflow-hidden relative`}
              >
                {/* Top glow accent */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.color} opacity-70 group-hover:opacity-100 transition-opacity`} />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/5 text-gray-400 border border-white/10 group-hover:text-white group-hover:border-primary-500/50 transition-colors">
                      {item.subtitle}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-primary-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  {/* Optional Live Preview inside card */}
                  {item.demoPreview && (
                    <div className="pt-2">
                      {item.demoPreview}
                    </div>
                  )}
                </div>

                <div className="pt-6 mt-6 border-t border-dark-border/60 flex items-center justify-between text-xs font-bold text-primary-400 group-hover:text-primary-300">
                  <span className="flex items-center gap-1">
                    <span>Try Feature in Interactive Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <Sparkles className="w-4 h-4 text-accent-cyan opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA banner below Bento */}
        <div className="mt-14 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-primary-900/30 via-accent-purple/20 to-primary-900/30 border border-primary-500/40 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <span>Ready to test the Scikit-Learn AI Engine live?</span>
              <Sparkles className="w-5 h-5 text-primary-400" />
            </h4>
            <p className="text-sm text-gray-300">Paste your resume text or search candidate vectors right now in our live sandbox.</p>
          </div>
          <button
            onClick={onOpenDemo}
            className="btn-primary shrink-0 py-3.5 px-7 font-bold text-sm shadow-lg shadow-primary-500/30 flex items-center gap-2"
          >
            <span>Launch Live AI Demo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};

export default AIFeatureShowcase;
