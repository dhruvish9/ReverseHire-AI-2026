import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, BarChart, UserCircle, Megaphone } from 'lucide-react';
import Modal from './Modal';

const CookieConsent = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: false,
    personalisation: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already set cookie preferences
    const savedConsent = localStorage.getItem('reversehire_cookie_consent');
    if (savedConsent) {
      setPreferences(JSON.parse(savedConsent));
    } else {
      // Small delay before showing banner for better UX
      const timer = setTimeout(() => setShowBanner(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const savePreferences = (newPrefs) => {
    localStorage.setItem('reversehire_cookie_consent', JSON.stringify(newPrefs));
    setPreferences(newPrefs);
    setShowBanner(false);
    setShowModal(false);
  };

  const handleAcceptAll = () => {
    savePreferences({
      necessary: true,
      analytics: true,
      personalisation: true,
      marketing: true,
    });
  };

  const handleRejectAll = () => {
    savePreferences({
      necessary: true,
      analytics: false,
      personalisation: false,
      marketing: false,
    });
  };

  const handleSaveChoices = () => {
    savePreferences(preferences);
  };

  const togglePreference = (key) => {
    if (key === 'necessary') return; // Cannot toggle necessary
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!showBanner && !showModal) return null;

  return (
    <>
      {/* Floating Banner */}
      {showBanner && !showModal && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 w-[95%] sm:w-[600px] z-50 animate-fadeIn">
          <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-primary-500/30 rounded-2xl shadow-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 backdrop-blur-xl">
            <div className="flex-1 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-amber-500/20 flex items-center justify-center shrink-0">
                <Cookie className="w-5 h-5 text-orange-600 dark:text-amber-400" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">We value your privacy</h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                  We use cookies to enhance your browsing experience, serve personalised content, and analyse traffic. By clicking <span className="font-semibold text-gray-900 dark:text-white">Accept</span>, you consent to our use of cookies.
                </p>
              </div>
            </div>
            <div className="flex w-full sm:w-auto items-center justify-end gap-3 shrink-0">
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg border border-gray-200 dark:border-dark-border transition-colors flex-1 sm:flex-none"
              >
                Manage
              </button>
              <button
                onClick={handleAcceptAll}
                className="btn-primary px-4 py-2 text-xs font-semibold shadow-md flex-1 sm:flex-none"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preferences Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          if (!localStorage.getItem('reversehire_cookie_consent')) {
            setShowBanner(true);
          }
          setShowModal(false);
        }}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          {/* Modal Header inside content area for custom styling matching the design */}
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-dark-border">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center shadow-lg">
              <Cookie className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">Cookie Preferences</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Control how we use cookies on ReverseHire AI</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            We use different types of cookies to optimise your experience on our platform. Click on the categories below to learn more and customise your preferences.
          </p>

          <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            {/* Strictly Necessary */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-bg/50 flex gap-4 transition-colors">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">Strictly Necessary</h4>
                  {/* Toggle UI - Disabled state */}
                  <div className="w-11 h-6 rounded-full bg-primary-500/50 flex items-center px-1 cursor-not-allowed opacity-70">
                    <div className="w-4 h-4 rounded-full bg-white transform translate-x-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Essential for the website to function. Cannot be disabled — they keep you logged in and secure.
                </p>
              </div>
            </div>

            {/* Analytics */}
            <div 
              className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card hover:border-primary-500/30 transition-colors flex gap-4 cursor-pointer"
              onClick={() => togglePreference('analytics')}
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center shrink-0">
                <BarChart className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">Analytics Cookies</h4>
                  {/* Toggle UI */}
                  <div className={`w-11 h-6 rounded-full flex items-center px-1 transition-colors ${preferences.analytics ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${preferences.analytics ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Help us understand how visitors interact with the site so we can improve performance and content.
                </p>
              </div>
            </div>

            {/* Personalisation */}
            <div 
              className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card hover:border-primary-500/30 transition-colors flex gap-4 cursor-pointer"
              onClick={() => togglePreference('personalisation')}
            >
              <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center shrink-0">
                <UserCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">Personalisation</h4>
                  {/* Toggle UI */}
                  <div className={`w-11 h-6 rounded-full flex items-center px-1 transition-colors ${preferences.personalisation ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${preferences.personalisation ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Allow us to remember your preferences and show you a tailored experience across sessions.
                </p>
              </div>
            </div>

            {/* Marketing */}
            <div 
              className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card hover:border-primary-500/30 transition-colors flex gap-4 cursor-pointer"
              onClick={() => togglePreference('marketing')}
            >
              <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center shrink-0">
                <Megaphone className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">Marketing</h4>
                  {/* Toggle UI */}
                  <div className={`w-11 h-6 rounded-full flex items-center px-1 transition-colors ${preferences.marketing ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${preferences.marketing ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Used to deliver relevant advertisements and track campaign effectiveness across platforms.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={handleRejectAll}
              className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors"
            >
              Reject All
            </button>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handleSaveChoices}
                className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl border border-gray-200 dark:border-dark-border transition-colors"
              >
                Save My Choices
              </button>
              <button
                onClick={handleAcceptAll}
                className="btn-primary w-full sm:w-auto px-6 py-2.5 text-sm shadow-md"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CookieConsent;
