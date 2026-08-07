import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthPage from './pages/AuthPage';
import Modal from './components/Modal';
import CookieConsent from './components/CookieConsent';
import ScrollToTop from './components/ScrollToTop';

// Sections
import AnnouncementBar from './sections/AnnouncementBar';
import HeroSection from './sections/HeroSection';
import PlatformStats from './sections/PlatformStats';
import WhyReverseHire from './sections/WhyReverseHire';
import HowItWorks from './sections/HowItWorks';
import AIFeatureShowcase from './sections/AIFeatureShowcase';

import BenefitsSection from './sections/BenefitsSection';
import AnalyticsPreview from './sections/AnalyticsPreview';

import FAQSection from './sections/FAQSection';
import FinalCTA from './sections/FinalCTA';

// Pages
import CandidateOnboarding from './sections/CandidateOnboarding/CandidateOnboarding';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import ResumeAnalyzerPage from './pages/ResumeAnalyzerPage';
import CareerIntelligencePage from './pages/CareerIntelligencePage';
import InterviewPrepPage from './pages/InterviewPrepPage';
import CareerCopilotPage from './pages/CareerCopilotPage';
import SettingsPage from './pages/SettingsPage';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AICandidateSearch from './pages/AICandidateSearch';
import ShortlistDashboard from './pages/ShortlistDashboard';
import InterviewsDashboard from './pages/InterviewsDashboard';
import CompanyProfilePage from './pages/CompanyProfilePage';
import JobPostingsPage from './pages/JobPostingsPage';
import JobEditorPage from './pages/JobEditorPage';
import Messages from './pages/Messages';
import InvitationsPage from './pages/InvitationsPage';
import JobOffersCandidatePage from './pages/JobOffersCandidatePage';
import GitHubCallback from './pages/GitHubCallback';
import RecruiterPremiumPage from './pages/RecruiterPremiumPage';

function LandingPage() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Automatically redirect logged-in users to their respective dashboards
    if (user) {
      if (user.role === 'candidate') {
        navigate('/dashboard');
      } else if (user.role === 'recruiter') {
        navigate('/recruiter-dashboard');
      }
    }
  }, [user, navigate]);


  const handleOpenDemo = () => {
    const demoSection = document.getElementById('demo');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      setDemoModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col font-sans selection:bg-primary-500 selection:text-white">
      <AnnouncementBar />
      <Navbar onOpenDemo={handleOpenDemo} />
      <main className="flex-grow overflow-x-hidden">
        <HeroSection onOpenDemo={handleOpenDemo} />
        <PlatformStats />
        <WhyReverseHire />
        <HowItWorks />
        <AIFeatureShowcase onOpenDemo={handleOpenDemo} />

        <BenefitsSection />
        <AnalyticsPreview />

        <FAQSection />
        <FinalCTA />
      </main>
      <Footer />

      <Modal isOpen={demoModalOpen} onClose={() => setDemoModalOpen(false)} title="ReverseHire AI Platform Walkthrough" maxWidth="max-w-4xl">
        <div className="space-y-4">
          <div className="aspect-video w-full rounded-2xl bg-dark-bg border border-dark-border overflow-hidden relative flex items-center justify-center shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-900/40 via-dark-card to-accent-purple/30 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-primary-500 flex items-center justify-center text-white shadow-2xl animate-pulse">
                <svg className="w-10 h-10 ml-1 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </div>
              <h3 className="text-2xl font-black text-white">Reverse Hiring in 90 Seconds</h3>
              <p className="text-sm text-gray-300 max-w-lg">Watch how top engineering candidates connect their GitHub, receive their Career Intelligence Score, and get direct interview invites from OpenAI and Stripe without a single job application.</p>
            </div>
          </div>
          <div className="flex justify-end">
            <button onClick={() => setDemoModalOpen(false)} className="btn-primary py-2.5 px-6 text-sm">
              Close Video & Test Sandbox Below
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ProtectedOnboardingRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-dark-bg flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!user || user.role !== 'candidate') return <Navigate to="/" />;
  return children;
}

function ProtectedRecruiterRoute({ children }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="min-h-screen bg-dark-bg flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!user || user.role !== 'recruiter') return <Navigate to="/" />;
  
  if (!profile?.company && location.pathname !== '/recruiter/company') {
    return <Navigate to="/recruiter/company" replace />;
  }
  
  return children;
}

export default function App() {
  return (
    <Router>
      <CookieConsent />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/oauth/github/callback" element={<GitHubCallback />} />
        <Route path="/onboarding" element={
          <ProtectedOnboardingRoute>
            <CandidateOnboarding />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedOnboardingRoute>
            <Dashboard />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/profile" element={
          <ProtectedOnboardingRoute>
            <ProfilePage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/messages" element={
          <ProtectedOnboardingRoute>
            <Messages />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/resume-analyzer" element={
          <ProtectedOnboardingRoute>
            <ResumeAnalyzerPage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/career-intelligence" element={
          <ProtectedOnboardingRoute>
            <CareerIntelligencePage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/interview-prep" element={
          <ProtectedOnboardingRoute>
            <InterviewPrepPage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/career-copilot" element={
          <ProtectedOnboardingRoute>
            <CareerCopilotPage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/settings" element={
          <ProtectedOnboardingRoute>
            <SettingsPage />
          </ProtectedOnboardingRoute>
        } />

        {/* Recruiter Routes */}
        <Route path="/recruiter-dashboard" element={
          <ProtectedRecruiterRoute>
            <RecruiterDashboard />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/search" element={
          <ProtectedRecruiterRoute>
            <AICandidateSearch />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/shortlist" element={
          <ProtectedRecruiterRoute>
            <ShortlistDashboard />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/interviews" element={
          <ProtectedRecruiterRoute>
            <InterviewsDashboard />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/invitations" element={
          <ProtectedOnboardingRoute>
            <InvitationsPage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/job-offers" element={
          <ProtectedOnboardingRoute>
            <JobOffersCandidatePage />
          </ProtectedOnboardingRoute>
        } />
        <Route path="/recruiter/messages" element={
          <ProtectedRecruiterRoute>
            <Messages />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/invitations" element={
          <ProtectedRecruiterRoute>
            <InvitationsPage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/settings" element={
          <ProtectedRecruiterRoute>
            <SettingsPage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/premium" element={
          <ProtectedRecruiterRoute>
            <RecruiterPremiumPage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/company" element={
          <ProtectedRecruiterRoute>
            <CompanyProfilePage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/jobs" element={
          <ProtectedRecruiterRoute>
            <JobPostingsPage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/jobs/new" element={
          <ProtectedRecruiterRoute>
            <JobEditorPage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/jobs/:id/edit" element={
          <ProtectedRecruiterRoute>
            <JobEditorPage />
          </ProtectedRecruiterRoute>
        } />
        <Route path="/recruiter/settings" element={
          <ProtectedRecruiterRoute>
            <SettingsPage />
          </ProtectedRecruiterRoute>
        } />

        {/* Default fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
