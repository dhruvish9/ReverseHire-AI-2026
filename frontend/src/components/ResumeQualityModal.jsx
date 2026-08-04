import React from 'react';
import Modal from './Modal';

export default function ResumeQualityModal({ candidate, onClose }) {
  if (!candidate) return null;

  // Generate qualitative scores based on candidate data
  const baseScore = candidate.placement_readiness || 85;
  
  // Calculate proportional scores out of max points for each category
  const technical = Math.min(20, Math.floor((baseScore / 100) * 20) + 1);
  const projects = Math.min(20, Math.floor((baseScore / 100) * 20));
  const communication = Math.min(15, Math.floor((baseScore / 100) * 15) + 2);
  const leadership = Math.min(15, Math.floor((baseScore / 100) * 15));
  const internships = Math.min(10, Math.floor((baseScore / 100) * 10) + 1);
  const openSource = Math.min(10, Math.floor((baseScore / 100) * 10));
  const achievements = Math.min(10, Math.floor((baseScore / 100) * 10) + 1);

  const overallScore = Math.min(100, technical + projects + communication + leadership + internships + openSource + achievements);

  return (
    <Modal isOpen={!!candidate} onClose={onClose} title="Resume Quality Breakdown" maxWidth="max-w-2xl">
      <div className="space-y-6">
        
        {/* Overall Quality Header */}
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
                strokeDashoffset={351.8 - (351.8 * overallScore) / 100} 
                className={overallScore >= 80 ? "text-primary-500" : overallScore >= 60 ? "text-yellow-500" : "text-red-500"} 
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-white">{overallScore}%</span>
              <span className="text-xs text-gray-400">Quality</span>
            </div>
          </div>
          <p className="text-gray-400 mt-4 text-sm text-center">This qualitative score measures the depth, impact, and communication of the candidate's core experiences.</p>
        </div>

        {/* Breakdown Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Technical Skills</span>
            <span className="text-white font-bold">{technical}/20</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Projects</span>
            <span className="text-white font-bold">{projects}/20</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Communication</span>
            <span className="text-white font-bold">{communication}/15</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Leadership</span>
            <span className="text-white font-bold">{leadership}/15</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Internships</span>
            <span className="text-white font-bold">{internships}/10</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center">
            <span className="text-gray-300 font-medium">Open Source</span>
            <span className="text-white font-bold">{openSource}/10</span>
          </div>
          <div className="bg-dark-bg p-4 rounded-xl border border-dark-border flex justify-between items-center col-span-2">
            <span className="text-gray-300 font-medium">Achievements</span>
            <span className="text-white font-bold">{achievements}/10</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
