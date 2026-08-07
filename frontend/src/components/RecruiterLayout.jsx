import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/api';
import { X, ChevronDown, User, Briefcase, MessageSquare, Settings, LogOut, Moon, Sun, Monitor, Bell, Search } from 'lucide-react';

const RecruiterLayout = ({ children }) => {
  const { user, profile, logout, theme, toggleTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await profileService.getNotifications();
        if (res.data && Array.isArray(res.data)) {
          setNotifications(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };
    fetchNotifications();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/recruiter-dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { name: 'AI Candidate Search', path: '/recruiter/search', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { name: 'Company Profile', path: '/recruiter/company', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { name: 'Job Postings', path: '/recruiter/jobs', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    { name: 'Candidate Shortlists', path: '/recruiter/shortlist', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
    { name: 'Invitations & Offers', path: '/recruiter/invitations', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { name: 'Messages', path: '/recruiter/messages', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
    { name: 'Premium Passes', path: '/recruiter/premium', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' },
    { name: 'Settings', path: '/recruiter/settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' }
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex font-sans selection:bg-primary-500 selection:text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-dark-card border-r border-dark-border flex flex-col flex-shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-dark-border">
          <Link to="/recruiter-dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white font-bold">
              R
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              ReverseHire
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-primary-500/10 text-primary-400' 
                      : 'text-gray-400 hover:text-gray-200 hover:bg-dark-hover'
                  }`}
                >
                  <svg className={`mr-3 h-5 w-5 flex-shrink-0 ${isActive ? 'text-primary-400' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-dark-border">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {profile?.company_details?.logo ? (
                <img className="h-9 w-9 rounded-full object-cover" src={profile.company_details.logo.startsWith('http') ? profile.company_details.logo : `http://localhost:8000${profile.company_details.logo}`} alt="" />
              ) : (
                <div className="h-9 w-9 rounded-full bg-dark-hover flex items-center justify-center text-gray-400 font-medium">
                  {profile?.company_details?.name?.charAt(0) || user?.first_name?.charAt(0) || 'U'}
                </div>
              )}
            </div>
            <div className="ml-3 truncate">
              <p className="text-sm font-medium text-white truncate">{profile?.company_details?.name || 'Recruiter'}</p>
              <p className="text-xs font-medium text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 w-full flex items-center justify-center px-4 py-2 border border-dark-border rounded-lg shadow-sm text-sm font-medium text-gray-300 hover:bg-dark-hover transition-colors"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 z-30 relative bg-dark-card border-b border-dark-border flex items-center justify-between px-8 flex-shrink-0">
          <div className="flex items-center space-x-3">
            {(() => {
              const currentItem = navItems.find(item => item.path === location.pathname);
              if (currentItem) {
                return (
                  <>
                    <div className="p-2 bg-primary-500/10 border border-primary-500/20 rounded-lg hidden sm:block">
                      <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={currentItem.icon} />
                      </svg>
                    </div>
                    <div>
                      <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent truncate">
                        {currentItem.name}
                      </h1>
                      <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-0.5">
                        {profile?.company_details?.name ? `${profile.company_details.name} Workspace` : 'Recruiter Workspace'}
                      </div>
                    </div>
                  </>
                );
              }
              return (
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent truncate">Dashboard</h1>
                  <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-0.5">Recruiter Workspace</div>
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
                    {navItems.map((item) => (
                      <Link
                        key={item.name}
                        to={item.path}
                        onClick={() => setShowSearch(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-hover transition-colors"
                      >
                        <svg className="mr-3 h-4 w-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                        </svg>
                        {item.name}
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
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold text-sm shadow-inner">
                  {user?.first_name ? user.first_name[0] : user?.email?.[0]?.toUpperCase()}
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
                  
                  <Link to="/recruiter/company" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <User className="w-4 h-4" />
                    Company Profile
                  </Link>
                  <Link to="/recruiter/jobs" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <Briefcase className="w-4 h-4" />
                    Job Postings
                  </Link>
                  <Link to="/recruiter/messages" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    Messages
                  </Link>
                  <Link to="/recruiter/settings" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors mb-2">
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

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto bg-dark-bg p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default RecruiterLayout;
