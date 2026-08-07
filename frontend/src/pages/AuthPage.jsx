import React, { useState, useEffect } from 'react';
import { Sparkles, Mail, Lock, User, Building, CheckCircle2, AlertCircle, ArrowRight, Loader2, Home, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGoogleLogin } from '@react-oauth/google';

const LoginSuccessOverlay = ({ message, mode }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center justify-center p-8 text-center h-full min-h-[400px]"
  >
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
      className="w-24 h-24 rounded-full border-4 border-emerald-500 flex items-center justify-center mb-8 relative"
    >
      <div className="absolute inset-0 rounded-full border-4 border-emerald-500/30 animate-ping"></div>
      <CheckCircle2 className="w-12 h-12 text-emerald-500" />
    </motion.div>
    
    <div className="flex items-center gap-3 text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8">
      <span className="text-emerald-500 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Verifying</span>
      <span className="w-8 h-px bg-dark-border" />
      <span className="text-emerald-500 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Securing</span>
      <span className="w-8 h-px bg-dark-border" />
      <span className="text-emerald-500 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Redirecting</span>
    </div>

    <motion.h2 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="text-3xl font-black text-white mb-3"
    >
      {mode === 'login' ? 'Welcome back!' : 'Account Created!'}
    </motion.h2>
    <motion.p 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="text-gray-400"
    >
      {message.includes('Redirecting') ? message : 'Redirecting to your dashboard...'}
    </motion.p>
  </motion.div>
);

const TermsModal = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;
  
  const content = type === 'terms' ? {
    title: 'Terms of Service',
    body: (
      <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
        <p><strong>1. Acceptance of Terms:</strong> By creating an account, you agree to abide by these Terms of Service.</p>
        <p><strong>2. User Conduct:</strong> You agree to provide accurate information and maintain the security of your account.</p>
        <p><strong>3. Platform Usage:</strong> Our platform is designed to connect candidates with recruiters. Any misuse or spamming will result in account termination.</p>
        <p><strong>4. Modifications:</strong> We reserve the right to update these terms at any time. Continued use implies acceptance of the new terms.</p>
      </div>
    )
  } : {
    title: 'Privacy Policy',
    body: (
      <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
        <p><strong>1. Data Collection:</strong> We collect information you provide directly to us when you create an account, update your profile, or communicate with us.</p>
        <p><strong>2. Data Usage:</strong> Your information is used to match you with potential employers and improve our services.</p>
        <p><strong>3. Data Sharing:</strong> We do not sell your personal data. Your profile is only shared with verified recruiters on our platform based on your privacy settings.</p>
        <p><strong>4. Security:</strong> We implement standard security measures to protect your personal information.</p>
      </div>
    )
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-lg bg-dark-card border border-dark-border rounded-2xl p-6 md:p-8 shadow-2xl z-10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-2xl font-bold text-white mb-6">{content.title}</h3>
        <div className="max-h-[60vh] overflow-y-auto pr-2">
          {content.body}
        </div>
        <div className="mt-8 pt-4 border-t border-dark-border flex justify-end">
          <button onClick={onClose} className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors">
            Got it
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AuthPage = ({ mode = 'login' }) => {
  const { login, register, oauthSignIn, error, setError } = useAuth();
  const navigate = useNavigate();
  
  // Default to candidate for both login and signup, can be toggled
  const [role, setRole] = useState('candidate'); 
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [title, setTitle] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('terms');

  // Clear errors and success messages when mode changes
  useEffect(() => {
    setError(null);
    setSuccessMsg('');
  }, [mode, setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMsg('');

    if (mode === 'login') {
      const res = await login(email, password, rememberMe);
      if (res.success) {
        const userName = res.user.first_name || res.user.email.split('@')[0];
        setSuccessMsg(`Welcome back, ${userName}! Redirecting...`);
        setTimeout(() => { navigate(res.user.role === 'recruiter' ? '/recruiter-dashboard' : '/dashboard'); }, 2500);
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
        setSuccessMsg(`Account created successfully! Redirecting...`);
        setTimeout(() => { navigate(role === 'recruiter' ? '/recruiter-dashboard' : '/onboarding'); }, 2500);
      }
    }
    setIsSubmitting(false);
  };

  const handleGoogleSuccess = async (tokenResponse) => {
    setIsSubmitting(true);
    setError(null);
    const res = await oauthSignIn('google', tokenResponse.access_token || tokenResponse.credential, role);
    if (res.success) {
      setSuccessMsg(`Google sign in successful! Redirecting...`);
      setTimeout(() => { navigate(res.user.role === 'recruiter' ? '/recruiter-dashboard' : '/dashboard'); }, 2500);
    }
    setIsSubmitting(false);
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => setError('Google sign in failed.'),
  });

  const handleGitHubLogin = () => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID || 'your-github-client-id';
    // Store role in sessionStorage so we know what they selected when they return
    sessionStorage.setItem('oauth_role', role);
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user:email`;
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-dark-bg selection:bg-primary-500 selection:text-white">
      {/* Left Side - Brand & Graphics */}
      <div className="hidden md:flex md:w-1/2 lg:w-5/12 bg-dark-card border-r border-dark-border relative overflow-hidden flex-col justify-between">
        {/* Background Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-600/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent-purple/20 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="relative z-10 p-10 lg:p-14 flex flex-col h-full">
          {/* Logo / Home Link */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 text-white hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tight">ReverseHire AI</span>
            </Link>
          </div>

          <div className="mt-auto mb-auto space-y-6">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-5xl font-black text-white leading-[1.1]"
            >
              {mode === 'login' ? 'Welcome back to the future of hiring.' : 'Stop applying. Start getting discovered.'}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-gray-400 max-w-sm leading-relaxed"
            >
              {mode === 'login' 
                ? 'Sign in to review your latest matches, update your skills, and respond to top-tier companies.'
                : 'Join a curated network where top tech companies compete for your talent. No cover letters required.'}
            </motion.p>
          </div>

          {/* Social Proof / Testimonial */}
          <div className="mt-auto p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary-900 overflow-hidden border border-primary-500/50 p-1">
                <img src="https://ui-avatars.com/api/?name=Sarah+Chen&background=0D8ABC&color=fff" alt="User" className="rounded-full w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">Sarah Chen</h4>
                <p className="text-xs text-primary-400">Senior ML Engineer</p>
              </div>
            </div>
            <p className="text-sm text-gray-300 italic leading-relaxed">
              "ReverseHire completely flipped the script. I just linked my GitHub and within a week had interviews with Stripe and OpenAI. It felt like magic."
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-24 bg-dark-bg relative overflow-y-auto">
        <Link to="/" className="absolute top-6 left-6 md:hidden flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <Home className="w-5 h-5" />
        </Link>
        
        <div className="mx-auto w-full max-w-md space-y-8 relative">
          
          {successMsg ? (
            <LoginSuccessOverlay message={successMsg} mode={mode} />
          ) : (
            <>
              <div className="text-center md:text-left">
            <h2 className="text-3xl font-black text-white mb-2">
              {mode === 'login' ? 'Sign in' : 'Create an account'}
            </h2>
            <p className="text-sm text-gray-400">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <Link 
                to={mode === 'login' ? '/signup' : '/login'} 
                className="text-primary-400 font-bold hover:text-primary-300 hover:underline transition-colors"
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </Link>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 p-1.5 bg-dark-card rounded-2xl border border-dark-border">
            <button
              type="button"
              onClick={() => setRole('candidate')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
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
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                role === 'recruiter'
                  ? 'bg-gradient-to-r from-accent-purple to-primary-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Building className="w-4 h-4" />
              I'm a Recruiter
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => loginWithGoogle()}
              disabled={isSubmitting}
              className={`flex items-center justify-center gap-2 py-3 px-4 bg-dark-card hover:bg-white/5 border border-dark-border hover:border-gray-600 rounded-xl text-sm font-semibold text-gray-200 transition-all ${role === 'recruiter' ? 'col-span-2' : ''}`}
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
              Google
            </button>
            {role === 'candidate' && (
              <button
                type="button"
                onClick={handleGitHubLogin}
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-dark-card hover:bg-white/5 border border-dark-border hover:border-gray-600 rounded-xl text-sm font-semibold text-gray-200 transition-all"
              >
                <FaGithub className="w-4 h-4 text-white" />
                GitHub
              </button>
            )}
          </div>

          <div className="relative flex items-center justify-center py-2">
            <div className="border-t border-dark-border w-full"></div>
            <span className="bg-dark-bg px-4 text-xs text-gray-500 uppercase tracking-widest font-semibold whitespace-nowrap shrink-0">Or continue with email</span>
            <div className="border-t border-dark-border w-full"></div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={role === 'candidate' ? 'Alex Mercer' : 'Sarah Connor'}
                      className="w-full pl-11 pr-4 py-3 text-sm bg-dark-card border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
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
                      className="w-full px-4 py-3 text-sm bg-dark-card border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Company Name</label>
                    <div className="relative">
                      <Building className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="OpenAI Talent Corp"
                        className="w-full pl-11 pr-4 py-3 text-sm bg-dark-card border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-3 text-sm bg-dark-card border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 text-sm bg-dark-card border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                />
              </div>
            </div>

            {mode === 'login' && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-dark-border bg-dark-card text-primary-500 focus:ring-0 cursor-pointer"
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
                  className="text-primary-400 font-semibold hover:text-primary-300 hover:underline focus:outline-none transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {mode === 'signup' && (
              <div className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 rounded border-dark-border bg-dark-card text-primary-500 focus:ring-0 cursor-pointer"
                />
                <label className="text-gray-400 leading-tight">
                  I agree to the <button type="button" onClick={() => { setModalType('terms'); setShowModal(true); }} className="text-primary-400 hover:underline">Terms of Service</button> and <button type="button" onClick={() => { setModalType('privacy'); setShowModal(true); }} className="text-primary-400 hover:underline">Privacy Policy</button>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3.5 mt-2 flex items-center justify-center gap-2 font-bold shadow-xl hover:shadow-primary-500/40 text-base"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
          </>
          )}

        </div>
      </div>
      
      <TermsModal isOpen={showModal} onClose={() => setShowModal(false)} type={modalType} />
    </div>
  );
};

export default AuthPage;
