import React from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import RecruiterLayout from '../components/RecruiterLayout';
import { useAuth } from '../context/AuthContext';
import { Settings, Moon, Sun, Monitor, Bell, Shield, LogOut, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const { user, profile, theme, toggleTheme, logout, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = React.useState('appearance');
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [privacyPublic, setPrivacyPublic] = React.useState(profile?.discoverable ?? true);
  const [expressStatus, setExpressStatus] = React.useState(null);

  React.useEffect(() => {
    fetch('http://localhost:5000/api/express/system-status')
      .then(res => res.json())
      .then(data => setExpressStatus(data))
      .catch(err => console.log('Express API Error:', err));
  }, []);

  const handlePrivacyToggle = async () => {
    const newValue = !privacyPublic;
    setPrivacyPublic(newValue);
    try {
      const { candidateService } = await import('../services/api');
      await candidateService.updateProfile({ discoverable: newValue });
      refreshProfile();
    } catch (e) {
      console.error(e);
      setPrivacyPublic(!newValue);
    }
  };

  const Layout = user?.role === 'recruiter' ? RecruiterLayout : DashboardLayout;

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
          <p className="text-gray-400">Manage your account preferences and application settings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="md:col-span-1 space-y-2">
            <button onClick={() => setActiveTab('appearance')} className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'appearance' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>Appearance</button>
            <button onClick={() => setActiveTab('notifications')} className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'notifications' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>Notifications</button>
            <button onClick={() => setActiveTab('privacy')} className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'privacy' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>Privacy & Security</button>
          </div>
          
          <div className="md:col-span-2 space-y-6">
            
            {activeTab === 'appearance' && (
            <div className="glass-panel p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Settings className="w-5 h-5"/> Theme Preferences</h3>
              <div className="grid grid-cols-3 gap-4">
                <button 
                  onClick={() => toggleTheme('light')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-colors ${theme === 'light' ? 'bg-primary-500/10 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400'}`}
                >
                  <Sun className="w-6 h-6" /> Light
                </button>
                <button 
                  onClick={() => toggleTheme('dark')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-colors ${theme === 'dark' ? 'bg-primary-500/10 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400'}`}
                >
                  <Moon className="w-6 h-6" /> Dark
                </button>
                <button 
                  onClick={() => toggleTheme('system')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-colors ${theme === 'system' ? 'bg-primary-500/10 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400'}`}
                >
                  <Monitor className="w-6 h-6" /> System
                </button>
              </div>
            </div>
            )}

            {activeTab === 'notifications' && (
            <div className="glass-panel p-6 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Bell className="w-5 h-5"/> Notifications</h3>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Email Alerts</h4>
                  <p className="text-sm text-gray-400">Receive interview invites via email</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={notificationsEnabled} onChange={() => setNotificationsEnabled(!notificationsEnabled)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                </label>
              </div>
            </div>
            )}

            {activeTab === 'privacy' && (
            <div className="glass-panel p-6 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Shield className="w-5 h-5"/> Privacy</h3>
              
              {user?.role === 'candidate' ? (
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">Discoverable Profile</h4>
                    <p className="text-sm text-gray-400">Allow recruiters to find your profile in AI search</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={privacyPublic} onChange={handlePrivacyToggle} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">Company Visibility</h4>
                    <p className="text-sm text-gray-400">Your company profile is always visible to candidates you invite.</p>
                  </div>
                </div>
              )}
            </div>
            )}
            
            
            <div className="glass-panel p-6 border-rose-500/30">
              <h3 className="text-lg font-bold text-rose-500 mb-4 flex items-center gap-2"><Shield className="w-5 h-5"/> Danger Zone</h3>
              
              <div className="space-y-4">
                <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dark-border text-gray-300 hover:bg-white/5 transition-colors font-medium">
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
                <button className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-rose-500/50 text-rose-500 hover:bg-rose-500/10 transition-colors font-medium">
                  <Trash2 className="w-5 h-5" /> Delete Account
                </button>
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </Layout>
  );
}
