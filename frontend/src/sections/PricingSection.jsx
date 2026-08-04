import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles, Zap, ShieldCheck, Award, ArrowRight } from 'lucide-react';

const PricingSection = ({ onOpenAuth }) => {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: "Candidate Discoverable",
      target: "For Software Engineers & AI Specialists",
      price: "Rs0",
      period: "forever",
      desc: "Stop applying. Build your AI talent profile and get discovered by top technology enterprises.",
      features: [
        "Verified AI Profile & GitHub OAuth",
        "Scikit-Learn ATS Resume Analysis",
        "Career Intelligence Score (0-100)",
        "Direct Interview Invitations with Upfront Salary",
        "AI Career Copilot Guidance",
        "Zero Cover Letters or Applications Required"
      ],
      btnText: "Join as Discoverable Talent",
      btnAction: () => onOpenAuth('signup'),
      popular: false,
      glow: "border-dark-border"
    },
    {
      name: "Recruiter Pro Growth",
      target: "For High-Growth Tech Teams & Startups",
      price: annual ? "Rs499" : "Rs599",
      period: "per seat / month",
      desc: "Instant access to 14,800+ pre-screened engineers without traditional agency fees.",
      features: [
        "Unrestricted Natural Language Vector Search",
        "Top 5 Semantic Candidate Ranking",
        "Up to 50 Direct Interview Invitations / mo",
        "Full Compensation & Remote Preference Filtering",
        "Verified GitHub Code Quality Graphs",
        "Dedicated Account Support & Slack Channel"
      ],
      btnText: "Start 14-Day Free Enterprise Trial",
      btnAction: () => onOpenAuth('signup'),
      popular: true,
      glow: "border-primary-500 shadow-2xl shadow-primary-500/20"
    },
    {
      name: "Enterprise Custom",
      target: "For Fortune 500 & Global Engineering VPs",
      price: "Custom",
      period: "annual billing",
      desc: "Custom AI taxonomy models fine-tuned specifically on your enterprise engineering codebase.",
      features: [
        "Unlimited Recruiter Seats & Invitations",
        "Custom ATS Integration (Workday / Greenhouse)",
        "Dedicated Python NLP Model Customization",
        "SSO / SAML & Enterprise GDPR Compliance",
        "Executive AI Hiring Benchmarking Reports",
        "24/7 Priority Engineering SLA Support"
      ],
      btnText: "Contact Engineering Sales",
      btnAction: () => onOpenAuth('signup'),
      popular: false,
      glow: "border-accent-purple/50"
    },
  ];

  return (
    <section id="pricing" className="relative py-24 md:py-32 bg-dark-bg overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-gradient-radial from-primary-500/10 via-accent-purple/5 to-transparent pointer-events-none blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-4 h-4 animate-pulse" />
            <span>Transparent Dual-Sided Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Predictable Plans for <span className="gradient-text">Massive Talent ROI</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Candidates never pay a dime to get discovered. Enterprises save up to 80% compared to legacy recruitment agencies and headhunter commissions.
          </p>

          {/* Billing Toggle */}
          <div className="pt-6 flex items-center justify-center gap-4">
            <span className={`text-sm font-bold ${!annual ? 'text-white' : 'text-gray-400'}`}>Monthly Billing</span>
            <button
              onClick={() => setAnnual(!annual)}
              className="relative w-14 h-8 rounded-full bg-dark-card border border-primary-500/50 p-1 transition-colors focus:outline-none"
            >
              <div className={`w-6 h-6 rounded-full bg-gradient-to-r from-primary-500 to-accent-cyan shadow-md transform transition-transform ${annual ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${annual ? 'text-white' : 'text-gray-400'}`}>Annual Billing</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase animate-pulse">
                Save 20%
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className={`p-8 glass-card border-2 ${plan.glow} flex flex-col justify-between relative overflow-hidden transition-transform`}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 px-6 py-1.5 bg-gradient-to-r from-primary-600 to-accent-cyan text-white font-black text-xs rounded-bl-2xl uppercase tracking-wider shadow-lg">
                  Most Popular
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-white">{plan.name}</h3>
                  <p className="text-xs text-primary-400 font-semibold mt-1">{plan.target}</p>
                </div>

                <div className="flex items-baseline gap-2 pb-6 border-b border-dark-border">
                  <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">{plan.price}</span>
                  <span className="text-xs font-semibold text-gray-400">/ {plan.period}</span>
                </div>

                <p className="text-sm text-gray-300 leading-relaxed">{plan.desc}</p>

                <div className="space-y-3 pt-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">What's Included:</span>
                  {plan.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-3 text-sm text-gray-200">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-dark-border/60">
                <button
                  onClick={plan.btnAction}
                  className={`w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all ${
                    plan.popular
                      ? 'btn-primary shadow-xl shadow-primary-500/30'
                      : 'bg-dark-bg hover:bg-white/10 border border-dark-border text-white shadow-md'
                  }`}
                >
                  <span>{plan.btnText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default PricingSection;
