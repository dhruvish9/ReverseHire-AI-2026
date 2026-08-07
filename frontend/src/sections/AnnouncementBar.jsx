import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Zap, Trophy, ShieldAlert } from 'lucide-react';

import { useNavigate } from 'react-router-dom';

const AnnouncementBar = () => {
  const navigate = useNavigate();
  const announcements = [
    { text: "🔥 ReverseHire AI 2.0 Beta is live! Top engineers are getting discovered 10x faster.", badge: "BETA RELEASE", color: "from-primary-500 to-accent-cyan" },
    { text: "⚡ New Feature: Real-time Scikit-Learn ATS Resume Scoring & NLP Skill Extraction available.", badge: "AI ENGINE 2.4", color: "from-accent-purple to-accent-pink" },
    { text: "🏆 100+ Candidates & 50+ Recruiters from Stripe, DeepMind & OpenAI have joined.", badge: "MILESTONE", color: "from-emerald-500 to-primary-500" },
  ];

  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const current = announcements[currentIdx];

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-10 bg-dark-bg/95 backdrop-blur-xl border-b border-dark-border/80 flex items-center justify-center px-4 overflow-hidden">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 truncate">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white uppercase tracking-wider bg-gradient-to-r ${current.color} shadow-sm shrink-0 animate-pulse`}>
            {current.badge}
          </span>
          <span className="text-gray-300 font-medium truncate transition-opacity duration-500">
            {current.text}
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-4 shrink-0">
          <button
            onClick={() => navigate('/signup')}
            className="text-primary-400 hover:text-primary-300 font-bold flex items-center gap-1 transition-colors group"
          >
            <span>Become Discoverable</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
