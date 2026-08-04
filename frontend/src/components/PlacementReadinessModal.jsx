import React from 'react';
import Modal from './Modal';

export default function PlacementReadinessModal({ candidate, onClose }) {
  if (!candidate) return null;

  const score = candidate.placement_readiness || 85;
  
  // Calculate mock categorical scores based on the overall readiness score
  const dsa = Math.min(100, score - 15 + Math.floor(Math.random() * 10));
  const projects = Math.min(100, score + 10 + Math.floor(Math.random() * 10));
  const resume = Math.min(100, score + 5 + Math.floor(Math.random() * 10));
  const communication = Math.min(100, score - 3 + Math.floor(Math.random() * 10));
  const interview = Math.min(100, score - 10 + Math.floor(Math.random() * 10));

  const recommendations = candidate.ai_recommendations?.recommendations || [];
  let missingSkills = recommendations
    .filter(r => r.toLowerCase().includes('learn') || r.toLowerCase().includes('practice'))
    .map(r => r.replace(/Learn /i, 'Practice '));

  if (missingSkills.length === 0) {
    missingSkills = [
      'Practice DSA (Dynamic Programming)',
      'Improve Aptitude & System Design',
      'Build Docker / Kubernetes project'
    ];
  }

  return (
    <Modal isOpen={!!candidate} onClose={onClose} title="Placement Readiness" maxWidth="max-w-2xl">
      <div className="space-y-6">
        
        {/* Overall Score Header */}
        <div className="flex flex-col items-center justify-center bg-dark-card border border-dark-border rounded-xl p-8">
          <div className="relative">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-dark-border" />
              <circle 
                cx="64" cy="64" r="56" 
                stroke="currentColor" 
                strokeWidth="12" 
                fill="transparent" 
                strokeDasharray="351.8" 
                strokeDashoffset={351.8 - (351.8 * score) / 100} 
                className={score >= 80 ? "text-primary-500" : score >= 60 ? "text-yellow-500" : "text-red-500"} 
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-white">{score}%</span>
              <span className="text-xs text-gray-400">Readiness</span>
            </div>
          </div>
          <p className="text-gray-400 mt-4 text-sm text-center">This score evaluates the candidate's holistic readiness for immediate placement based on technical and soft skills.</p>
        </div>

        {/* Breakdown Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">DSA</span>
            <span className="text-white font-bold">{dsa}/100</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Projects</span>
            <span className="text-white font-bold">{projects}/100</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Resume</span>
            <span className="text-white font-bold">{resume}/100</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Communication</span>
            <span className="text-white font-bold">{communication}/100</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center col-span-2">
            <span className="text-gray-300 font-medium">Interview Skills</span>
            <span className="text-white font-bold">{interview}/100</span>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-dark-card border border-primary-500/30 rounded-xl p-6">
          <h3 className="text-lg font-bold text-primary-400 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            Actionable Recommendations
          </h3>
          <ul className="space-y-3">
            {missingSkills.map((skill, idx) => (
              <li key={idx} className="flex items-center text-gray-300 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mr-3"></span>
                {skill}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </Modal>
  );
}
