import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle, Sparkles, ShieldCheck } from 'lucide-react';

const FAQSection = () => {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: "How does Reverse Hiring differ from LinkedIn or traditional job boards?",
      a: "On LinkedIn or standard job boards, you must actively search and submit hundreds of cold applications into automated ATS black holes. ReverseHire AI flips the funnel: you create one verified AI talent profile, set your guaranteed upfront salary floor, and let pre-screened recruiters from top enterprises send you direct interview invitations."
    },
    {
      q: "How is my resume scored by the Python AI engine?",
      a: "Our machine learning pipeline uses Scikit-Learn TF-IDF vectorizers and cosine similarity algorithms trained on over 50,000 engineering job descriptions from companies like Stripe, OpenAI, and Google. We evaluate keyword taxonomy, commit velocity from GitHub, and semantic experience relevance to generate your objective 0-100 Career Intelligence Score."
    },
    {
      q: "Is my current employer able to see that I am in the discoverable pool?",
      a: "No. Privacy is our paramount architectural priority. You can block specific corporate domains (e.g., your current employer) so they can never see your discoverable profile or Career Intelligence Score. Your identity is only revealed when you explicitly accept a recruiter's interview invitation."
    },
    {
      q: "How do upfront salary expectations work during recruiter matching?",
      a: "When completing your smart profile, you set your minimum target base salary and total compensation floor. Recruiters searching our vector database are filtered automatically; they cannot send you an interview request unless the role's budget meets or exceeds your specified threshold."
    },
    {
      q: "What engineering disciplines and tech stacks are currently supported?",
      a: "ReverseHire AI specializes in high-demand technical roles: Machine Learning / AI Engineers, Full-Stack Developers (React / Next.js / Python / Django / Node), Backend Systems Architects, DevOps / Kubernetes Specialists, and Data Scientists."
    },
    {
      q: "How do I connect my GitHub account for code quality verification?",
      a: "Simply click 'Connect GitHub' in your dashboard or during registration. Our secure OAuth integration analyzes public repository activity, commit frequency, star density, and language diversity without ever accessing your private source code or proprietary IP."
    }
  ];

  return (
    <section id="faq" className="relative py-24 md:py-32 bg-dark-card/30 border-t border-dark-border overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-purple/10 border border-accent-purple/30 text-accent-purple text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Everything You Need to <span className="gradient-text">Know About AI Hiring</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Have questions about our Django REST backend, Scikit-Learn NLP algorithms, or privacy guarantees? We have answers.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.q}
                className={`transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? 'glass-panel border-primary-500/50 shadow-premium-glow'
                    : 'glass-card hover:border-gray-500'
                }`}
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span className="font-bold text-base sm:text-lg text-white flex items-center gap-3">
                    <span className="text-xs font-mono text-primary-400 px-2 py-1 rounded bg-primary-500/10 border border-primary-500/20 shrink-0">
                      Q{idx + 1}
                    </span>
                    <span>{faq.q}</span>
                  </span>
                  <div className={`p-2 rounded-xl bg-white/5 text-gray-400 transition-transform duration-300 shrink-0 ${
                    isOpen ? 'rotate-180 text-primary-400 bg-primary-500/10' : ''
                  }`}>
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-2 text-sm sm:text-base text-gray-300 leading-relaxed border-t border-dark-border/60">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Support contact banner */}
        <div className="mt-14 p-6 rounded-2xl bg-dark-bg border border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Still have questions about custom enterprise deployments?</h4>
              <p className="text-xs text-gray-400">Our engineering architects respond to inquiries within 2 business hours.</p>
            </div>
          </div>
          <a
            href="#contact"
            className="px-5 py-2.5 bg-dark-card hover:bg-white/10 border border-dark-border text-white text-xs font-bold rounded-xl transition-colors shrink-0"
          >
            Contact Engineering Team →
          </a>
        </div>

      </div>
    </section>
  );
};

export default FAQSection;
