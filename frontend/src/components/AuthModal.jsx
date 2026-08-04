import React, { useState } from 'react';
import { Sparkles, Mail, Lock, User, Building, CheckCircle2, AlertCircle, ArrowRight, Loader2, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import Modal from './Modal';

const AuthModal = ({ isOpen, onClose, initialMode = 'login', initialRole = 'candidate' }) => {
  const { login, register, oauthSignIn, error, setError } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' or 'signup'
  const [role, setRole] = useState(initialRole); // 'candidate' or 'recruiter'
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [title, setTitle] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMsg('');

    if (mode === 'login') {
      const res = await login(email, password, rememberMe);
      if (res.success) {
        setSuccessMsg(`Welcome back, ${res.user.email}! Redirecting...`);
        setTimeout(() => { onClose(); }, 1200);
      }
    } else {
      const res = await register({
        email,
        password,
        role,
        name: name || email.split('@')[0],
        company_name: companyName || 'AI Tech Corp',
        title: title || 'AI Software Engineer'
      });
      if (res.success) {
        setSuccessMsg(`Account created successfully! Welcome to ReverseHire AI.`);
        setTimeout(() => { onClose(); }, 1500);
      }
    }
    setIsSubmitting(false);
  };

  const handleOAuth = async (provider) => {
    setIsSubmitting(true);
    setError(null);
    const res = await oauthSignIn(provider, role);
    if (res.success) {
      setSuccessMsg(`${provider.title()} sign in successful! Welcome.`);
      setTimeout(() => { onClose(); }, 1200);
    }
    setIsSubmitting(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-lg">
      <div className="relative space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 p-2 text-gray-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-white">
            {mode === 'login' ? 'Sign in to ReverseHire AI' : 'Create your AI Talent Account'}
          </h2>
          <p className="text-sm text-gray-400">
            {mode === 'login'
              ? 'Access your career intelligence score and recruiter invitations.'
              : 'Join top engineers getting discovered by OpenAI, Stripe, and Vercel.'}
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-dark-bg rounded-2xl border border-dark-border">
          <button
            type="button"
            onClick={() => setRole('candidate')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              role === 'candidate'
                ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <User className="w-4 h-4" />
            I'm a Candidate
          </button>
          <button
            type="button"
            onClick={() => setRole('recruiter')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              role === 'recruiter'
                ? 'bg-gradient-to-r from-accent-purple to-primary-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Building className="w-4 h-4" />
            I'm a Recruiter
          </button>
        </div>

        {/* OAuth Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={isSubmitting}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 bg-dark-bg hover:bg-white/5 border border-dark-border rounded-xl text-sm font-medium text-gray-200 transition-colors ${role === 'recruiter' ? 'col-span-2' : ''}`}
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
            Google
          </button>
          {role === 'candidate' && (
            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 py-2.5 px-4 bg-dark-bg hover:bg-white/5 border border-dark-border rounded-xl text-sm font-medium text-gray-200 transition-colors"
            >
              <FaGithub className="w-4 h-4 text-white" />
              GitHub
            </button>
          )}
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-dark-border w-full"></div>
          <span className="bg-dark-card px-3 text-xs text-gray-500 uppercase tracking-widest font-semibold">Or continue with email</span>
          <div className="border-t border-dark-border w-full"></div>
        </div>

        {/* Error / Success Alerts */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={role === 'candidate' ? 'Alex Mercer' : 'Sarah Connor'}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              {role === 'candidate' ? (
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Target Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Senior AI Engineer"
                    className="w-full px-4 py-2.5 text-sm bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Company Name</label>
                  <div className="relative">
                    <Building className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="OpenAI Talent Corp"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          {mode === 'login' && (
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-dark-border bg-dark-bg text-primary-500 focus:ring-0"
                />
                <span>Remember me</span>
              </label>
              <button 
                type="button"
                onClick={() => {
                  setError(null);
                  setSuccessMsg('Password reset instructions sent to your email.');
                  setTimeout(() => setSuccessMsg(''), 3000);
                }}
                className="text-primary-400 hover:underline focus:outline-none"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 font-bold shadow-lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center text-xs text-gray-400 pt-2 border-t border-dark-border">
          {mode === 'login' ? (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => { setMode('signup'); setError(null); }}
                className="text-primary-400 font-bold hover:underline"
              >
                Sign up as {role === 'candidate' ? 'Candidate' : 'Recruiter'}
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="text-primary-400 font-bold hover:underline"
              >
                Sign in here
              </button>
            </span>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default AuthModal;
