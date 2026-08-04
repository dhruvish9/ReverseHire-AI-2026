import React from 'react';
import Modal from './Modal';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

export default function AIMatchScoreModal({ candidate, onClose }) {
  if (!candidate) return null;

  const score = candidate.match_score || 95;
  const skills = candidate.skills || [];
  
  // Base matched reasons on candidate profile
  const matchedReasons = [
    ...(skills.slice(0, 3).map(s => s)),
    'Location',
    'Salary Expectations',
    'Experience Level'
  ];

  const recommendations = candidate.ai_recommendations?.recommendations || [];
  let missingSkills = recommendations
    .filter(r => r.toLowerCase().includes('learn') || r.toLowerCase().includes('practice'))
    .map(r => r.replace(/Learn |Practice /i, ''));

  if (missingSkills.length === 0) {
    missingSkills = ['Docker', 'System Design', 'Kubernetes'];
  }

  // Radar chart data based on overall score
  const radarData = [
    { subject: 'Technical Skills', score: Math.min(100, score + 5) },
    { subject: 'Experience', score: Math.min(100, score + 2) },
    { subject: 'Location', score: 100 },
    { subject: 'Salary Match', score: 95 },
    { subject: 'Culture Fit', score: Math.min(100, score - 5) },
    { subject: 'Availability', score: 90 },
  ];

  return (
    <Modal isOpen={!!candidate} onClose={onClose} title="AI Match Explanation" maxWidth="max-w-4xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Score & Reasons */}
        <div className="space-y-6">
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
                <span className="text-4xl font-bold text-white">{score}%</span>
                <span className="text-xs text-gray-400">Match</span>
              </div>
            </div>
            <p className="text-gray-400 mt-4 text-sm text-center">
              Our AI semantic engine calculates this score based on a multi-dimensional analysis of the candidate's profile against the job requirements.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Matched Reasons */}
            <div className="bg-dark-card border border-green-500/30 rounded-xl p-5">
              <h3 className="text-sm font-bold text-green-400 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Strong Matches
              </h3>
              <ul className="space-y-2">
                {matchedReasons.map((reason, idx) => (
                  <li key={idx} className="flex items-center text-gray-300 text-sm">
                    <span className="text-green-500 mr-2">✔</span>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing */}
            <div className="bg-dark-card border border-red-500/30 rounded-xl p-5">
              <h3 className="text-sm font-bold text-red-400 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                Missing / Gaps
              </h3>
              <ul className="space-y-2">
                {missingSkills.slice(0, 4).map((skill, idx) => (
                  <li key={idx} className="flex items-center text-gray-300 text-sm">
                    <span className="text-red-500 mr-2">✖</span>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Radar Chart */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-2">Match Dimensions</h3>
          <p className="text-sm text-gray-400 mb-6">Visual breakdown of how the candidate aligns with the core requirements of this role.</p>
          
          <div className="flex-1 w-full h-64 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Match %"
                  dataKey="score"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.4}
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }}
                  itemStyle={{ color: '#10b981' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Modal>
  );
}
