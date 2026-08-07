import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Building, UserCheck, FileText, Cpu, Award, Sparkles, Send, CheckCircle, Search, BarChart2, GitCompare, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa';

const HowItWorks = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('candidate'); // 'candidate' or 'recruiter'

  const candidateSteps = [
    { title: "Create Account", desc: "Sign up with Email, Google, or GitHub in 10 seconds.", icon: User },
    { title: "Complete Smart Profile", desc: "Input target role, remote preference, and salary expectations.", icon: UserCheck },
    { title: "Upload Resume", desc: "Our Scikit-Learn NLP engine parses your experience instantly.", icon: FileText },
    { title: "Connect GitHub", desc: "Verify code quality, commit density, and repository stars.", icon: FaGithub },
    { title: "AI Resume Analysis", desc: "Get deep ATS feedback and keyword diversity scoring.", icon: Cpu },
    { title: "Career Intelligence Score", desc: "Receive your objective 0-100 talent benchmark rating.", icon: Award },
    { title: "Become Discoverable", desc: "Enter our exclusive AI search pool visible only to verified VPs.", icon: Sparkles },
    { title: "Receive Invitations", desc: "Get direct interview requests with upfront salary figures.", icon: Send },
    { title: "Get Hired", desc: "Accept your dream role with zero cold applications or spam.", icon: CheckCircle },
  ];

  const recruiterSteps = [
    { title: "Register Company", desc: "Sign up with corporate email or verified enterprise SSO.", icon: Building },
    { title: "Verify Company", desc: "Our trust team authenticates your hiring authority.", icon: ShieldCheckIcon },
    { title: "Search Candidates", desc: "Use semantic AI search across 14,800+ pre-screened engineers.", icon: Search },
    { title: "AI Candidate Ranking", desc: "Scikit-Learn TF-IDF models rank talent by exact skill fit.", icon: BarChart2 },
    { title: "Compare Profiles", desc: "Review Career Intelligence Scores and verified GitHub graphs.", icon: GitCompare },
    { title: "Send Invitation", desc: "Send direct interview requests bypassing traditional ATS.", icon: Send },
    { title: "Hire Top Talent", desc: "Close world-class AI engineers 10x faster than LinkedIn.", icon: Briefcase },
  ];

  function ShieldCheckIcon(props) {
    return (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>
      </svg>
    );
  }

  const currentSteps = activeTab === 'candidate' ? candidateSteps : recruiterSteps;

  return (
    <section id="how-it-works" className="relative py-24 md:py-32 bg-dark-bg overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} />
            <span>Interactive Workflow Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            How <span className="gradient-text">ReverseHire AI</span> Works
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Experience an automated talent pipeline where Python AI models connect world-class engineers with high-growth technology enterprises.
          </p>

          {/* Role Tabs */}
          <div className="pt-4 flex justify-center">
            <div className="inline-flex p-1.5 rounded-2xl bg-dark-card border border-dark-border shadow-xl">
              <button
                onClick={() => setActiveTab('candidate')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all ${
                  activeTab === 'candidate'
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Candidate Journey (9 Steps)</span>
              </button>
              <button
                onClick={() => setActiveTab('recruiter')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all ${
                  activeTab === 'recruiter'
                    ? 'bg-gradient-to-r from-accent-purple to-primary-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>Recruiter Journey (7 Steps)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Timeline Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {currentSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="relative p-6 glass-card-interactive flex flex-col justify-between group overflow-hidden"
                >
                  {/* Step Number Badge */}
                  <div className="absolute top-4 right-6 font-mono font-black text-4xl text-white/5 group-hover:text-primary-500/20 transition-colors pointer-events-none">
                    0{idx + 1}
                  </div>

                  <div className="space-y-4 relative z-10">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${
                      activeTab === 'candidate'
                        ? 'bg-gradient-to-br from-primary-500 to-accent-cyan shadow-primary-500/20'
                        : 'bg-gradient-to-br from-accent-purple to-primary-500 shadow-accent-purple/20'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-primary-400">Step {idx + 1}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white group-hover:text-primary-300 transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>

                  {/* Bottom indicator */}
                  <div className="pt-4 mt-4 border-t border-dark-border/60 flex items-center justify-between text-xs font-semibold text-gray-500 group-hover:text-gray-300">
                    <span>{activeTab === 'candidate' ? 'AI Talent Pipeline' : 'Enterprise Recruitment'}</span>
                    <span className="w-2 h-2 rounded-full bg-primary-500 group-hover:animate-ping" />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* CTA below timeline */}
        <div className="mt-16 text-center">
          <button
            onClick={() => navigate('/signup')}
            className="btn-primary py-4 px-8 text-base font-bold shadow-xl shadow-primary-500/25"
          >
            <span>Start Your {activeTab === 'candidate' ? 'Discoverable Profile' : 'AI Candidate Search'}</span>
          </button>
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
