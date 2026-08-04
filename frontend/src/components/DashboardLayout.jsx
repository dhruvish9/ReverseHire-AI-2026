import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { profile } = useAuth();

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
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 bg-dark-bg border border-dark-border rounded-lg text-gray-400 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
