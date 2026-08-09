import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { Menu, Bell, X, ChevronDown, User, Briefcase, MessageSquare, Settings, LogOut, Moon, Sun, Monitor, Search, ChevronRight, LayoutDashboard, FileText, BrainCircuit, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { candidateService } from '../services/api';
import { useLocation, Link, useNavigate } from 'react-router-dom';

const candidateNavItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Profile', path: '/profile', icon: User },
  { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText },
  { name: 'Career Intelligence', path: '/career-intelligence', icon: BrainCircuit },
  { name: 'Interview Prep', path: '/interview-prep', icon: Target },
  { name: 'Invitations', path: '/invitations', icon: FileText },
  { name: 'Job Offers', path: '/job-offers', icon: FileText },
  { name: 'Messages', path: '/messages', icon: MessageSquare },
  { name: 'AI Copilot', path: '/career-copilot', icon: MessageSquare },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { profile, user, logout, theme, toggleTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await candidateService.getCandidateNotifications();
        if (res.data && Array.isArray(res.data)) {
          setNotifications(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };
    if (profile && (profile.onboarding_completed || profile.user?.onboarding_completed)) {
        fetchNotifications();
    }
  }, [profile]);

  const profileImageUrl = profile?.profile_picture 
    ? `http://localhost:8000${profile.profile_picture}` 
    : profile?.avatar_url;

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex font-sans selection:bg-primary-500 selection:text-white">
      {/* Background Mesh */}
      <div className="fixed inset-0 pointer-events-none aurora-bg opacity-30 z-0"></div>

      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-h-screen relative z-10 w-full overflow-x-hidden">
        {/* Top Navbar Mobile */}
        <header className="lg:hidden flex items-center justify-between p-4 glass-panel border-b border-dark-border sticky top-0 z-30 bg-dark-card/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center">
              <span className="text-white font-black text-sm">R</span>
            </div>
            <span className="font-bold text-white">ReverseHire</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 bg-dark-bg border border-dark-border rounded-lg text-gray-400 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Desktop & General Header with Notifications */}
        <header className="hidden lg:flex h-16 z-20 relative bg-dark-card border-b border-dark-border items-center justify-between px-8 flex-shrink-0">
          <div className="flex items-center space-x-3">
            {(() => {
              const currentItem = candidateNavItems.find(item => item.path === location.pathname);
              if (currentItem) {
                const Icon = currentItem.icon;
                return (
                  <>
                    <div className="p-2 bg-primary-500/10 border border-primary-500/20 rounded-lg hidden sm:block">
                      <Icon className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent truncate">
                        {currentItem.name}
                      </h1>
                      <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-0.5">
                        {currentItem.name === 'Dashboard' 
                          ? (user?.first_name ? `Welcome, ${user.first_name}` : 'Candidate Portal') 
                          : 'Candidate Workspace'}
                      </div>
                    </div>
                  </>
                );
              }
              return (
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent capitalize truncate">
                    {location.pathname.split('/').pop().replace('-', ' ') || 'Dashboard'}
                  </h1>
                  <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-0.5">
                    Candidate Workspace
                  </div>
                </div>
              );
            })()}
          </div>
          <div className="flex items-center space-x-4 relative">
            
            {/* Search Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowSearch(!showSearch)}
                className="p-2 text-gray-400 hover:text-white rounded-full border border-dark-border hover:bg-dark-hover transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>

              {showSearch && (
                <div className="absolute right-0 top-12 mt-2 w-64 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-dark-bg">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Quick Navigate</h3>
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1">
                    {candidateNavItems.map((item) => (
                      <Link
                        key={item.name}
                        to={item.path}
                        onClick={() => setShowSearch(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-hover transition-colors"
                      >
                        <span>{item.name}</span>
                        <ChevronRight className="w-4 h-4 text-primary-400 opacity-50" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => toggleTheme(theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark')}
              className="p-2 text-gray-400 hover:text-white rounded-full border border-dark-border hover:bg-dark-hover transition-colors"
            >
              {theme === 'light' ? <Sun className="w-5 h-5" /> : theme === 'dark' ? <Moon className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="text-gray-400 hover:text-white relative p-2 rounded-full border border-dark-border hover:bg-dark-hover transition-colors"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-dark-card border border-dark-bg"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-12 mt-2 w-80 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-dark-border flex justify-between items-center bg-gray-50 dark:bg-dark-bg">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
                    <div className="flex items-center gap-3">
                      <span onClick={() => setNotifications([])} className="text-xs text-primary-400 hover:text-primary-300 cursor-pointer transition-colors">Mark all as read</span>
                      <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center flex flex-col items-center justify-center space-y-2">
                        <Bell className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        <p className="text-gray-500 dark:text-gray-400 text-sm">No new notifications</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100 dark:divide-dark-border">
                        {notifications.map(notif => (
                          <div key={notif.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors">
                            <p className="text-sm text-gray-700 dark:text-gray-200">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-primary-500/50 hover:border-primary-500 hover:bg-primary-500/5 transition-colors bg-white dark:bg-dark-bg text-gray-900 dark:text-white"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold text-sm shadow-inner overflow-hidden">
                  {profileImageUrl ? (
                    <img src={profileImageUrl} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    user?.first_name ? user.first_name[0] : user?.email?.[0]?.toUpperCase()
                  )}
                </div>
                <span className="text-sm font-semibold hidden sm:block">
                  {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.email?.split('@')[0]}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 top-12 mt-2 w-56 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl shadow-2xl z-50 overflow-hidden py-2">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-dark-border mb-2">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                      {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.email?.split('@')[0]}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                  </div>
                  
                  <Link to="/profile" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <User className="w-4 h-4" />
                    Profile
                  </Link>
                  <Link to="/job-offers" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <Briefcase className="w-4 h-4" />
                    My Jobs
                  </Link>
                  <Link to="/messages" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    Messages
                  </Link>
                  <Link to="/settings" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors mb-2">
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                  
                  <div className="border-t border-gray-100 dark:border-dark-border pt-2">
                    <button 
                      onClick={async () => { await logout(); navigate('/'); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
