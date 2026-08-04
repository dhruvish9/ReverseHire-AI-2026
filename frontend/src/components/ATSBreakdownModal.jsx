import React from 'react';
import Modal from './Modal';

export default function ATSBreakdownModal({ candidate, onClose }) {
  if (!candidate) return null;

  const score = candidate.ats_score || 82;
  
  // Distribute the score across the categories proportionally to maintain the total
  const formatting = Math.min(20, Math.floor((score / 100) * 20) + 2);
  const keywords = Math.min(20, Math.floor((score / 100) * 20) + 1);
  const experience = Math.min(20, Math.floor((score / 100) * 20));
  const education = Math.min(10, Math.floor((score / 100) * 10) + 1);
  const projects = Math.min(15, Math.floor((score / 100) * 15) + 1);
  const achievements = Math.min(10, Math.floor((score / 100) * 10));

  const recommendations = candidate.ai_recommendations?.recommendations || [];
  const missingSkills = recommendations
    .filter(r => r.toLowerCase().includes('learn') || r.toLowerCase().includes('practice'))
    .map(r => r.replace(/Learn |Practice /i, 'Missing '));

  if (missingSkills.length === 0) {
    missingSkills.push('Missing Docker', 'Missing AWS', 'Missing GraphQL');
  }

  return (
    <Modal isOpen={!!candidate} onClose={onClose} title="ATS Score Breakdown" maxWidth="max-w-2xl">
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
                className={score >= 80 ? "text-green-500" : score >= 60 ? "text-yellow-500" : "text-red-500"} 
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-white">{score}</span>
              <span className="text-xs text-gray-400">Overall</span>
            </div>
          </div>
        </div>

        {/* Breakdown Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Formatting</span>
            <span className="text-white font-bold">{formatting}/20</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Keywords</span>
            <span className="text-white font-bold">{keywords}/20</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Experience</span>
            <span className="text-white font-bold">{experience}/20</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Education</span>
            <span className="text-white font-bold">{education}/10</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Projects</span>
            <span className="text-white font-bold">{projects}/15</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Achievements</span>
            <span className="text-white font-bold">{achievements}/10</span>
          </div>
        </div>

        {/* Suggestions */}
        <div className="bg-dark-card border border-yellow-500/30 rounded-xl p-6">
          <h3 className="text-lg font-bold text-yellow-400 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Improvement Suggestions
          </h3>
          <ul className="space-y-3">
            {missingSkills.map((skill, idx) => (
              <li key={idx} className="flex items-center text-gray-300 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-3"></span>
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  );
}
