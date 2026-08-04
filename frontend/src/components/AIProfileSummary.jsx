import React from 'react';

export default function AIProfileSummary({ candidate }) {
  if (!candidate) return null;

  // Mocking detailed analytical data based on candidate stats
  const strengths = (candidate.skills || []).slice(0, 3).map(s => `Strong foundation in ${s}`);
  if (candidate.match_score > 85) strengths.push('Excellent overall semantic match for role');
  if (candidate.ats_score > 85) strengths.push('Highly structured, ATS-compliant resume formatting');

  const weaknesses = [];
  if (candidate.placement_readiness < 80) weaknesses.push('May require additional interview preparation');
  if (candidate.github_repos < 10) weaknesses.push('Limited recent open-source footprint');
  if (weaknesses.length === 0) weaknesses.push('Lacks recent quantifiable metrics in latest role');

  const techSkills = candidate.skills || [];
  const softSkills = ['Communication', 'Team Collaboration', 'Problem Solving', 'Adaptability'];

  const suitableRoles = [candidate.title || 'Software Engineer', 'Technical Lead', 'Backend Developer'];
  
  const riskFactors = [];
  if (candidate.ats_score < 75) riskFactors.push('Resume formatting may fail stringent ATS parsers.');
  if (candidate.placement_readiness < 70) riskFactors.push('Communication skills flag in readiness assessment.');
  if (riskFactors.length === 0) riskFactors.push('Slightly higher salary expectation than standard budget.');

  const interviewFocus = [
    'Deep dive into system design capabilities',
    `Assess hands-on proficiency with ${techSkills[0] || 'core stack'}`,
    'Evaluate behavioral fit within cross-functional teams'
  ];

  // Final Recommendation Logic
  let recBadge = { text: 'MAYBE', color: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' };
  const avgScore = (candidate.match_score + candidate.ats_score + candidate.placement_readiness) / 3;
  if (avgScore >= 85) {
    recBadge = { text: 'HIRE', color: 'bg-green-500/20 text-green-500 border-green-500/30' };
  } else if (avgScore < 70) {
    recBadge = { text: 'REJECT', color: 'bg-red-500/20 text-red-500 border-red-500/30' };
  }

  return (
    <div className="bg-dark-card border border-dark-border rounded-xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center">
          <svg className="w-6 h-6 text-primary-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          Comprehensive AI Summary
        </h3>
        <div className={`px-4 py-1.5 border rounded-full font-bold text-sm tracking-widest ${recBadge.color}`}>
          {recBadge.text}
        </div>
      </div>
      
      <div className="space-y-6">
        
        {/* Executive Summary */}
        <div className="p-4 bg-dark-bg border border-dark-border rounded-lg text-gray-300 text-sm leading-relaxed relative overflow-hidden">
          <div className="absolute top-2 right-2 text-primary-500/10">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <p className="relative z-10">{candidate.bio}</p>
        </div>

        {/* 2-Col Grid for Lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Strengths */}
          <div>
            <h4 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">Top Strengths</h4>
            <ul className="space-y-2">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start text-sm text-gray-300">
                  <span className="text-green-500 mr-2 mt-0.5">✔</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div>
            <h4 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">Weaknesses / Areas to Probe</h4>
            <ul className="space-y-2">
              {weaknesses.map((w, i) => (
                <li key={i} className="flex items-start text-sm text-gray-300">
                  <span className="text-yellow-500 mr-2 mt-0.5">⚠</span>
                  {w}
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Pills Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-dark-border">
          <div>
            <h4 className="text-sm font-bold text-gray-400 mb-2">Technical Skills</h4>
            <div className="flex flex-wrap gap-1.5">
              {techSkills.map(s => <span key={s} className="px-2 py-0.5 bg-dark-hover border border-dark-border text-gray-300 text-xs rounded">{s}</span>)}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-400 mb-2">Soft Skills (Inferred)</h4>
            <div className="flex flex-wrap gap-1.5">
              {softSkills.map(s => <span key={s} className="px-2 py-0.5 bg-primary-900/30 border border-primary-500/30 text-primary-300 text-xs rounded">{s}</span>)}
            </div>
          </div>
        </div>

        {/* Roles & Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-dark-border">
          <div>
            <h4 className="text-sm font-bold text-gray-400 mb-2">Suitable Roles</h4>
            <ul className="list-disc pl-4 text-sm text-gray-300 space-y-1">
              {suitableRoles.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-400 mb-2">Expected Salary</h4>
            <span className="inline-block px-3 py-1 bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-bold rounded-lg">
              {candidate.salary_expectation || '$120,000 - $140,000'}
            </span>
          </div>
        </div>

        {/* Interview Focus & Risk Factors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-dark-border">
          <div className="bg-dark-bg border border-dark-border rounded-lg p-4">
            <h4 className="text-sm font-bold text-primary-400 mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              Interview Focus
            </h4>
            <ul className="space-y-2">
              {interviewFocus.map((f, i) => (
                <li key={i} className="flex items-start text-xs text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mr-2 mt-1.5 flex-shrink-0"></span>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-dark-bg border border-red-500/20 rounded-lg p-4">
            <h4 className="text-sm font-bold text-red-400 mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Risk Factors
            </h4>
            <ul className="space-y-2">
              {riskFactors.map((r, i) => (
                <li key={i} className="flex items-start text-xs text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2 mt-1.5 flex-shrink-0"></span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
