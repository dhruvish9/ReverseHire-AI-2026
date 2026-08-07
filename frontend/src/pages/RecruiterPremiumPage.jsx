import React from 'react';
import { motion } from 'framer-motion';
import { Check, Star, Zap, Crown, ShieldCheck, ArrowRight } from 'lucide-react';
import RecruiterLayout from '../components/RecruiterLayout';

const RecruiterPremiumPage = () => {

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly Pass',
      price: '₹9,999',
      period: '/month',
      description: 'Perfect for fast-growing startups and boutique agencies.',
      icon: <Zap className="w-6 h-6 text-emerald-400" />,
      color: 'from-emerald-500/20 to-emerald-500/5',
      borderColor: 'border-emerald-500/30',
      buttonBg: 'bg-emerald-500 hover:bg-emerald-600',
      popular: false,
      features: [
        'Up to 50 AI Candidate Matches per month',
        'Advanced Resume Analysis Engine',
        'Standard Email Support',
        '3 Active Job Postings',
        'Basic Analytics Dashboard'
      ]
    },
    {
      id: 'annual',
      name: 'Annual Pass',
      price: '₹89,999',
      period: '/year',
      description: 'The ultimate enterprise talent intelligence suite.',
      icon: <Crown className="w-6 h-6 text-amber-400" />,
      color: 'from-amber-500/20 to-amber-500/5',
      borderColor: 'border-amber-500/30',
      buttonBg: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600',
      popular: true,
      features: [
        'Unlimited AI Candidate Matches',
        'Deep Career Intelligence & GitHub Analytics',
        'Priority 24/7 Phone & Email Support',
        'Unlimited Job Postings',
        'Advanced Custom Analytics & Export',
        'Dedicated Account Manager'
      ]
    }
  ];

  return (
    <RecruiterLayout>
      <div className="flex-1 overflow-y-auto bg-dark-bg text-white selection:bg-primary-500 selection:text-white p-6 lg:p-10 relative">
        
        {/* Decorative Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-[120px] mix-blend-screen" />
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[150px] mix-blend-screen" />
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
          
          {/* Header */}
          <div className="text-center mb-16 space-y-4">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-sm font-bold uppercase tracking-wider"
            >
              <Star className="w-4 h-4 fill-current" />
              <span>Future Scope</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-black tracking-tight"
            >
              Unlock <span className="gradient-text">Premium Intelligence</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-gray-400 max-w-2xl mx-auto text-lg"
            >
              Accelerate your hiring pipeline with advanced AI analytics, unlimited matching, and deep technical vetting tools.
            </motion.p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {plans.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + (idx * 0.1) }}
                className={`relative rounded-3xl overflow-hidden bg-dark-card border transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-${plan.popular ? 'amber' : 'emerald'}-500/10 ${plan.borderColor}`}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
                )}
                {plan.popular && (
                  <div className="absolute top-5 right-5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Recommended
                  </div>
                )}

                <div className={`p-8 bg-gradient-to-b ${plan.color}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-dark-bg rounded-xl shadow-inner border border-dark-border">
                      {plan.icon}
                    </div>
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                  </div>
                  
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-4xl font-black">{plan.price}</span>
                    <span className="text-gray-400 font-medium">{plan.period}</span>
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed">{plan.description}</p>
                </div>

                <div className="p-8">
                  <button 
                    onClick={() => alert(`Upgrading to ${plan.name} is a future feature! Stay tuned.`)}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 mb-8 ${plan.buttonBg}`}
                  >
                    Subscribe Now <ArrowRight className="w-5 h-5" />
                  </button>

                  <div className="space-y-4">
                    <p className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-4">What's included</p>
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="mt-0.5 p-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 shrink-0">
                          <Check className="w-3 h-3 text-emerald-400" />
                        </div>
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
             <p className="text-gray-500 text-sm">Need a custom enterprise volume plan? <a href="#" className="text-primary-400 hover:underline">Contact Sales</a></p>
          </div>

        </div>
      </div>
    </RecruiterLayout>
  );
};

export default RecruiterPremiumPage;
