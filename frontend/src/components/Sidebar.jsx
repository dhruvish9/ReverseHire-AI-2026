import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, User, FileText, BrainCircuit, 
  MessageSquare, Settings, Menu, X, ChevronLeft, Target, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, setIsOpen }) {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const isDesktopCollapsed = !isOpen && !isHovered;

  const navItems = [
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

  const profileImageUrl = profile?.profile_picture 
    ? `http://localhost:8000${profile.profile_picture}` 
    : profile?.avatar_url;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ 
          width: isOpen || isHovered ? 280 : 80,
          x: isOpen || window.innerWidth >= 1024 ? 0 : -280 
        }}
        onMouseEnter={() => window.innerWidth >= 1024 && setIsHovered(true)}
        onMouseLeave={() => window.innerWidth >= 1024 && setIsHovered(false)}
        className="fixed lg:sticky top-0 left-0 h-screen z-50 glass-panel border-r border-dark-border bg-dark-card/95 backdrop-blur-xl flex flex-col transition-all duration-300"
      >
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center shrink-0 shadow-lg shadow-primary-500/20">
              <span className="text-white font-black text-xl">R</span>
            </div>
            {(isOpen || isHovered) && (
              <motion.span 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-xl font-black text-white"
              >
                ReverseHire
              </motion.span>
            )}
          </div>
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2 no-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3 rounded-xl transition-all group relative overflow-hidden
                ${isActive ? 'text-white bg-primary-500/10 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
              title={isDesktopCollapsed ? item.name : ""}
              onClick={() => {
                setIsOpen(false);
                setIsHovered(false);
              }}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div 
                      layoutId="activeNavIndicator"
                      className="absolute left-0 w-1 h-full bg-primary-500 rounded-r-full"
                    />
                  )}
                  <item.icon className={`w-6 h-6 shrink-0 transition-colors ${isActive ? 'text-primary-400' : 'group-hover:text-primary-400'}`} />
                  
                  {(isOpen || isHovered) && (
                    <span className="font-medium whitespace-nowrap">{item.name}</span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Profile Area */}
        <div className="p-4 border-t border-dark-border">
          <div 
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer overflow-hidden"
            onClick={() => {
              navigate('/profile');
              setIsOpen(false);
              setIsHovered(false);
            }}
          >
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center shrink-0 border border-gray-700 overflow-hidden">
              {profileImageUrl ? (
                <img src={profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-gray-400" />
              )}
            </div>
            {(isOpen || isHovered) && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}` : user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.email}
                </p>
                <p className="text-xs text-gray-500 truncate capitalize">{user?.role}</p>
              </div>
            )}
          </div>
          
          <button 
            onClick={async () => { await logout(); navigate('/'); }}
            className={`w-full mt-2 flex items-center gap-4 px-4 py-3 rounded-xl transition-all group text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 ${!(isOpen || isHovered) ? 'justify-center' : ''}`}
            title={isDesktopCollapsed ? "Log Out" : ""}
          >
            <LogOut className="w-6 h-6 shrink-0" />
            {(isOpen || isHovered) && (
              <span className="font-medium whitespace-nowrap">Log Out</span>
            )}
          </button>
        </div>

        {/* Desktop Toggle */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="hidden lg:flex absolute -right-3 top-24 w-6 h-6 bg-dark-card border border-dark-border rounded-full items-center justify-center text-gray-400 hover:text-white hover:border-primary-500 transition-colors z-50 shadow-lg"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${!isOpen ? 'rotate-180' : ''}`} />
        </button>
      </motion.aside>
    </>
  );
}
