import React from 'react';
import Modal from './Modal';
import ResumeAnalyzerModal from './ResumeAnalyzerModal';
import ATSBreakdownModal from './ATSBreakdownModal';
import ResumeQualityModal from './ResumeQualityModal';
import GithubAnalyticsModal from './GithubAnalyticsModal';
import PlacementReadinessModal from './PlacementReadinessModal';
import AIMatchScoreModal from './AIMatchScoreModal';
import AIProfileSummary from './AIProfileSummary';
import AddToShortlistModal from './AddToShortlistModal';
import ScheduleInterviewModal from './ScheduleInterviewModal';
import SendAssessmentModal from './SendAssessmentModal';
import SendJobOfferModal from './SendJobOfferModal';
import { useShortlist } from '../context/ShortlistContext';

export default function CandidateProfileModal({ candidate, onClose }) {
  const [showResumeAnalyzer, setShowResumeAnalyzer] = React.useState(false);
  const [showAtsModal, setShowAtsModal] = React.useState(false);
  const [showQualityModal, setShowQualityModal] = React.useState(false);
  const [showGithubModal, setShowGithubModal] = React.useState(false);
  const [showReadinessModal, setShowReadinessModal] = React.useState(false);
  const [showMatchModal, setShowMatchModal] = React.useState(false);
  const [showShortlistModal, setShowShortlistModal] = React.useState(false);
  const [showScheduleModal, setShowScheduleModal] = React.useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = React.useState(false);
  const [showJobOfferModal, setShowJobOfferModal] = React.useState(false);

  const { isShortlisted, removeFromShortlist } = useShortlist();

  if (!candidate) return null;

  const isSaved = candidate && isShortlisted(candidate.id);

  return (
    <Modal isOpen={!!candidate} onClose={onClose} title={`${candidate.first_name} ${candidate.last_name} - AI Profile`} maxWidth="max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Basic Info & Scores */}
        <div className="space-y-6">
          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-dark-hover flex items-center justify-center text-2xl font-bold text-gray-300">
                {candidate.first_name ? candidate.first_name[0] : 'C'}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{candidate.first_name} {candidate.last_name}</h2>
                <p className="text-primary-500 font-medium">{candidate.title}</p>
                <p className="text-sm text-gray-400 mt-1">{candidate.location}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div 
                className="bg-dark-bg rounded-lg p-3 border border-dark-border text-center cursor-pointer hover:border-green-500/50 transition-colors"
                onClick={() => setShowMatchModal(true)}
              >
                <p className="text-xs text-gray-400">Match Score</p>
                <p className="text-2xl font-bold text-green-400">{candidate.match_score}%</p>
                <p className="text-[10px] text-green-400 mt-1">View Breakdown</p>
              </div>
              <div 
                className="bg-dark-bg rounded-lg p-3 border border-dark-border text-center cursor-pointer hover:border-primary-500 transition-colors"
                onClick={() => setShowAtsModal(true)}
              >
                <p className="text-xs text-gray-400">ATS Score</p>
                <p className="text-2xl font-bold text-white">{candidate.ats_score}/100</p>
                <p className="text-[10px] text-primary-400 mt-1">View Breakdown</p>
              </div>
              <div 
                className="bg-dark-bg rounded-lg p-3 border border-dark-border text-center cursor-pointer hover:border-primary-500 transition-colors"
                onClick={() => setShowQualityModal(true)}
              >
                <p className="text-xs text-gray-400">Resume Quality</p>
                <p className="text-2xl font-bold text-primary-400">{candidate.placement_readiness || 85}/100</p>
                <p className="text-[10px] text-primary-400 mt-1">View Breakdown</p>
              </div>
              <div 
                className="bg-dark-bg rounded-lg p-3 border border-dark-border text-center cursor-pointer hover:border-primary-500 transition-colors"
                onClick={() => setShowReadinessModal(true)}
              >
                <p className="text-xs text-gray-400">Readiness</p>
                <p className="text-2xl font-bold text-primary-400">{candidate.placement_readiness || 85}/100</p>
                <p className="text-[10px] text-primary-400 mt-1">View Breakdown</p>
              </div>
              <div className="bg-dark-bg rounded-lg p-3 border border-dark-border text-center">
                <p className="text-xs text-gray-400">Career Intel</p>
                <p className="text-2xl font-bold text-accent-purple">{candidate.career_intelligence_score}</p>
              </div>
              <div className="bg-dark-bg rounded-lg p-3 border border-dark-border text-center">
                <p className="text-xs text-gray-400">Profile Rank</p>
                <p className="text-2xl font-bold text-yellow-400">Top 5%</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button 
                onClick={() => isSaved ? removeFromShortlist(candidate.id) : setShowShortlistModal(true)}
                className={`w-full py-2.5 flex items-center justify-center font-bold text-sm transition-colors rounded-lg ${isSaved ? 'bg-dark-hover text-white border border-dark-border' : 'btn-primary'}`}
              >
                <svg className="w-5 h-5 mr-2" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                  {isSaved 
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  }
                </svg>
                {isSaved ? 'Saved to Shortlist' : 'Shortlist Candidate'}
              </button>
              <button 
                onClick={() => setShowScheduleModal(true)}
                className="w-full btn-secondary py-2.5 flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Message & Invite
              </button>
              <button 
                onClick={() => setShowAssessmentModal(true)}
                className="w-full btn-secondary py-2.5 flex items-center justify-center bg-dark-bg border border-dark-border"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Assign Assessment
              </button>
              <button 
                onClick={() => setShowJobOfferModal(true)}
                className="w-full py-2.5 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-bold text-sm shadow-[0_0_15px_rgba(34,197,94,0.3)]"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Send Job Offer
              </button>
              <button 
                onClick={() => setShowResumeAnalyzer(true)}
                className="w-full py-2.5 flex items-center justify-center bg-dark-bg border border-primary-500/30 text-primary-400 rounded-lg hover:bg-primary-500/10 transition-colors font-medium text-sm"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                View AI Resume Analysis
              </button>
            </div>
          </div>
          
          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Preferences</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-dark-border pb-2">
                <span className="text-gray-400">Experience</span>
                <span className="text-gray-200 font-medium">{candidate.experience_level}</span>
              </div>
              <div className="flex justify-between border-b border-dark-border pb-2">
                <span className="text-gray-400">Work Model</span>
                <span className="text-gray-200 font-medium">{candidate.work_model}</span>
              </div>
              <div className="flex justify-between border-b border-dark-border pb-2">
                <span className="text-gray-400">Salary Expectation</span>
                <span className="text-gray-200 font-medium">{candidate.salary_expectation}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-gray-400">Notice Period</span>
                <span className="text-gray-200 font-medium">{candidate.notice_period}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Deep Details */}
        <div className="lg:col-span-2 space-y-6">
          
          <AIProfileSummary candidate={candidate} />

          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-3">Top Skills</h3>
            <div className="flex flex-wrap gap-2">
              {(candidate.skills || []).map(skill => (
                <span key={skill} className="px-3 py-1.5 bg-dark-hover border border-dark-border text-gray-200 rounded-lg text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                GitHub Intelligence
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Total Repos</span>
                  <span className="text-white font-medium">{candidate.github_repos}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Total Stars</span>
                  <span className="text-white font-medium">{candidate.github_stars}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-400 block mb-2">Top Languages</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(candidate.github_languages || []).map(lang => (
                      <span key={lang} className="px-2 py-0.5 bg-dark-bg border border-dark-border text-gray-300 text-xs rounded">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={() => setShowGithubModal(true)}
                  className="w-full mt-2 py-2 btn-secondary flex items-center justify-center text-sm"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  View Full Analytics
                </button>
              </div>
            </div>

            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">AI Recommendations</h3>
              <ul className="space-y-3">
                {candidate.ai_recommendations?.recommendations?.slice(0, 4).map((rec, idx) => (
                  <li key={idx} className="flex items-start">
                    <svg className="w-4 h-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    <span className="text-sm text-gray-300">{rec}</span>
                  </li>
                )) || <li className="text-sm text-gray-500">No recommendations available.</li>}
              </ul>
            </div>
          </div>
          
        </div>
      </div>

      {showResumeAnalyzer && (
        <ResumeAnalyzerModal 
          candidateId={candidate.id} 
          candidateName={`${candidate.first_name} ${candidate.last_name}`}
          onClose={() => setShowResumeAnalyzer(false)} 
        />
      )}
      
      {showAtsModal && (
        <ATSBreakdownModal
          candidate={candidate}
          onClose={() => setShowAtsModal(false)}
        />
      )}
      
      {showQualityModal && (
        <ResumeQualityModal
          candidate={candidate}
          onClose={() => setShowQualityModal(false)}
        />
      )}
      
      {showGithubModal && (
        <GithubAnalyticsModal
          candidateId={candidate.id}
          candidateName={`${candidate.first_name} ${candidate.last_name}`}
          onClose={() => setShowGithubModal(false)}
        />
      )}
      
      {showReadinessModal && (
        <PlacementReadinessModal
          candidate={candidate}
          onClose={() => setShowReadinessModal(false)}
        />
      )}
      
      {showMatchModal && (
        <AIMatchScoreModal
          candidate={candidate}
          onClose={() => setShowMatchModal(false)}
        />
      )}

      {showShortlistModal && (
        <AddToShortlistModal
          candidate={candidate}
          onClose={() => setShowShortlistModal(false)}
        />
      )}

      {showScheduleModal && (
        <ScheduleInterviewModal
          candidate={candidate}
          onClose={() => setShowScheduleModal(false)}
        />
      )}

      {showAssessmentModal && (
        <SendAssessmentModal
          candidate={candidate}
          onClose={() => setShowAssessmentModal(false)}
        />
      )}

      {showJobOfferModal && (
        <SendJobOfferModal
          candidate={candidate}
          onClose={() => setShowJobOfferModal(false)}
        />
      )}
    </Modal>
  );
}
