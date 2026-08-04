import React from 'react';
import { Sparkles, Mail, ArrowRight, Heart } from 'lucide-react';
import { FaGithub, FaTwitter, FaLinkedin } from 'react-icons/fa';

const Footer = () => {
  const footerLinks = {
    product: [
      { name: 'AI Resume Analyzer', href: '#demo' },
      { name: 'Career Intelligence Score', href: '#features' },
      { name: 'Recruiter Candidate Ranking', href: '#how-it-works' },
      { name: 'GitHub Analytics Integration', href: '#features' },
      { name: 'Interactive Pricing', href: '#pricing' },
    ],
    company: [
      { name: 'About ReverseHire', href: '#about' },
      { name: 'Talent Intelligence Team', href: '#about' },
      { name: 'Careers at ReverseHire', href: '#' },
      { name: 'Press & Media Kit', href: '#' },
      { name: 'Contact Engineering', href: '#contact' },
    ],
    resources: [
      { name: 'AI Hiring Benchmark Report', href: '#' },
      { name: 'ATS Keyword Taxonomy Guide', href: '#' },
      { name: 'Reverse Hiring vs LinkedIn', href: '#why-us' },
      { name: 'API Documentation (DRF / Swagger)', href: '#' },
      { name: 'System Status', href: '#' },
    ],
    legal: [
      { name: 'Privacy Policy (GDPR / CCPA)', href: '#' },
      { name: 'Terms of Service', href: '#' },
      { name: 'AI Data Security & Ethics', href: '#' },
      { name: 'Cookie Preferences', href: '#' },
    ],
  };

  return (
    <footer className="relative bg-dark-bg border-t border-dark-border/80 pt-16 pb-12 overflow-hidden">
      {/* Glow mesh */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-to-r from-primary-500/10 via-accent-purple/10 to-accent-cyan/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-14 border-b border-dark-border">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <a href="#home" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 via-accent-purple to-accent-cyan flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                ReverseHire <span className="text-xs px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-400 border border-primary-500/40 uppercase">AI</span>
              </span>
            </a>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              The AI-powered Reverse Hiring & Talent Intelligence Platform. We flip traditional recruitment on its head so top engineers stop applying and start getting discovered by industry leaders.
            </p>

            {/* Newsletter Signup */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Subscribe to AI Hiring Insights</p>
              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-3.5 py-2 text-sm bg-dark-card border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                />
                <button className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-1 shadow-md shadow-primary-500/20">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Product</h3>
            <ul className="space-y-2.5">
              {footerLinks.product.map((item) => (
                <li key={item.name}>
                  <a href={item.href} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-2.5">
              {footerLinks.company.map((item) => (
                <li key={item.name}>
                  <a href={item.href} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Resources</h3>
            <ul className="space-y-2.5">
              {footerLinks.resources.map((item) => (
                <li key={item.name}>
                  <a href={item.href} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Legal & Trust</h3>
            <ul className="space-y-2.5">
              {footerLinks.legal.map((item) => (
                <li key={item.name}>
                  <a href={item.href} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} ReverseHire AI, Inc. All rights reserved. Powered by Django REST Framework & React Vite.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="p-2 bg-dark-card hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="GitHub">
              <FaGithub className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 bg-dark-card hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="Twitter">
              <FaTwitter className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 bg-dark-card hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="LinkedIn">
              <FaLinkedin className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 bg-dark-card hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="Email">
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
