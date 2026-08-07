import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Menu, X, LogIn, UserPlus, LogOut, User, Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onOpenDemo }) => {
  const navigate = useNavigate();
  const { user, profile, logout, theme, toggleTheme } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <header className={`fixed top-10 left-0 right-0 z-40 transition-all duration-300 px-4 sm:px-6 lg:px-8 ${
      scrolled ? 'py-2' : 'py-4'
    }`}>
      <div className="max-w-7xl mx-auto">
        <nav className={`flex items-center justify-between px-6 py-3.5 rounded-2xl transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 dark:bg-dark-card/90 backdrop-blur-xl border border-gray-200 dark:border-primary-500/30 shadow-2xl shadow-black/5 dark:shadow-black/40'
            : 'bg-white/60 dark:bg-dark-card/60 backdrop-blur-md border border-gray-200 dark:border-dark-border/80 shadow-lg'
        }`}>
          {/* Logo */}
          <a href="#home" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 via-accent-purple to-accent-cyan flex items-center justify-center text-white shadow-lg shadow-primary-500/30 group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-gray-900 dark:text-white flex items-center gap-1.5">
                ReverseHire <span className="text-xs px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-500/40 font-semibold uppercase">AI</span>
              </span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 -mt-1 hidden sm:block">Talent Intelligence Platform</span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="px-3.5 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={() => toggleTheme(theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark')}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-white/5"
              title={`Current theme: ${theme}. Click to toggle.`}
            >
              {theme === 'light' ? <Sun className="w-5 h-5" /> : theme === 'dark' ? <Moon className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </button>
            {/* Auth State / Actions */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdown(!userDropdown)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-gray-100/50 dark:bg-dark-bg/50 border border-gray-200 dark:border-dark-border hover:border-primary-500/50 hover:bg-gray-200/50 dark:hover:bg-white/5 transition-all"
                >
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-xs font-bold text-white uppercase shadow-inner">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      user.first_name ? user.first_name[0] : user.email[0]
                    )}
                  </div>
                  <span className="max-w-[100px] truncate text-sm font-semibold text-gray-700 dark:text-gray-200">{user.first_name || user.email.split('@')[0]}</span>
                </button>

                {userDropdown && (
                  <div className="absolute right-0 mt-2 w-56 py-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-2xl z-50">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-dark-border">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Signed in as</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user.email}</p>
                    </div>
                    {user.role === 'candidate' && !user.onboarding_completed ? (
                      <Link to="/onboarding" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-amber-600 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-white/5 transition-colors font-semibold">
                        <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                        Complete Profile
                      </Link>
                    ) : (
                      <Link to="/profile" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-colors">
                        <User className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                        View AI Profile
                      </Link>
                    )}
                    <div className="border-t border-gray-100 dark:border-dark-border mt-1 pt-1">
                      <button
                        onClick={() => { logout(); setUserDropdown(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="btn-primary text-sm !px-4 !py-2 shadow-md hover:shadow-primary-500/30 flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-lg focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 p-4 bg-white/95 dark:bg-dark-card/95 backdrop-blur-2xl border border-gray-200 dark:border-dark-border rounded-2xl shadow-2xl">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
                >
                  {link.name}
                </a>
              ))}
              <div className="border-t border-gray-200 dark:border-dark-border my-2 pt-2 flex flex-col gap-2">
                {user ? (
                  <>
                    <div className="px-4 py-2 bg-primary-50 dark:bg-primary-500/10 rounded-xl border border-primary-100 dark:border-primary-500/30">
                      <p className="text-xs text-primary-600 dark:text-primary-400 font-semibold">{user.role.toUpperCase()}</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => { logout(); setMobileMenuOpen(false); }}
                      className="w-full py-2.5 text-center text-sm font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 rounded-xl"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { navigate('/login'); setMobileMenuOpen(false); }}
                      className="w-full py-2.5 text-center text-sm font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-dark-bg rounded-xl border border-gray-200 dark:border-dark-border"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => { navigate('/signup'); setMobileMenuOpen(false); }}
                      className="btn-primary w-full text-center text-sm"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;