import React, { useState } from 'react';
import Modal from './Modal';
import AddToShortlistModal from './AddToShortlistModal';
import { useShortlist } from '../context/ShortlistContext';

export default function CandidateComparisonModal({ candidateA, candidateB, onClose, onViewProfile }) {
  const [shortlistWinner, setShortlistWinner] = useState(null);
  const { isShortlisted, removeFromShortlist } = useShortlist();
  if (!candidateA || !candidateB) return null;

  // Determine winner based on a weighted mock score
  const scoreA = (candidateA.match_score * 0.4) + (candidateA.ats_score * 0.3) + (candidateA.placement_readiness * 0.3);
  const scoreB = (candidateB.match_score * 0.4) + (candidateB.ats_score * 0.3) + (candidateB.placement_readiness * 0.3);
  
  const winner = scoreA >= scoreB ? candidateA : candidateB;
  const isAWinner = winner.id === candidateA.id;

  const aiReasoning = isAWinner 
    ? `${candidateA.first_name} is recommended due to a stronger overall match score (${candidateA.match_score}%) and higher placement readiness, making them a better immediate fit for the role.`
    : `${candidateB.first_name} is recommended due to a stronger overall match score (${candidateB.match_score}%) and higher placement readiness, making them a better immediate fit for the role.`;
    
  const isWinnerShortlisted = isShortlisted(winner.id);

  return (
    <Modal isOpen={!!candidateA && !!candidateB} onClose={onClose} title="Candidate Comparison" maxWidth="max-w-5xl">
      <div className="space-y-6">
        
        {/* Top Header */}
        <div className="grid grid-cols-3 gap-4 text-center items-center">
          <div className={`p-4 rounded-xl border ${isAWinner ? 'bg-primary-900/20 border-primary-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-dark-bg border-dark-border'}`}>
            {isAWinner && (
              <div className="inline-block mb-2 px-3 py-1 bg-primary-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                🏆 Best Candidate
              </div>
            )}
            <div className="w-16 h-16 mx-auto rounded-full bg-dark-hover flex items-center justify-center text-2xl font-bold text-gray-300 mb-2">
              {candidateA.first_name ? candidateA.first_name[0] : 'A'}
            </div>
            <h3 className="text-xl font-bold text-white">{candidateA.first_name} {candidateA.last_name}</h3>
            <p className="text-sm text-gray-400">{candidateA.title}</p>
          </div>
          
          <div className="flex flex-col items-center justify-center">
            <span className="text-4xl font-black text-gray-600">VS</span>
          </div>

          <div className={`p-4 rounded-xl border ${!isAWinner ? 'bg-primary-900/20 border-primary-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-dark-bg border-dark-border'}`}>
            {!isAWinner && (
              <div className="inline-block mb-2 px-3 py-1 bg-primary-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                🏆 Best Candidate
              </div>
            )}
            <div className="w-16 h-16 mx-auto rounded-full bg-dark-hover flex items-center justify-center text-2xl font-bold text-gray-300 mb-2">
              {candidateB.first_name ? candidateB.first_name[0] : 'B'}
            </div>
            <h3 className="text-xl font-bold text-white">{candidateB.first_name} {candidateB.last_name}</h3>
            <p className="text-sm text-gray-400">{candidateB.title}</p>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-hidden border border-dark-border rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-dark-card border-b border-dark-border">
              <tr>
                <th className="p-4 text-gray-400 font-medium w-1/3">Metric</th>
                <th className={`p-4 font-bold ${isAWinner ? 'text-primary-400' : 'text-white'} w-1/3`}>{candidateA.first_name}</th>
                <th className={`p-4 font-bold ${!isAWinner ? 'text-primary-400' : 'text-white'} w-1/3`}>{candidateB.first_name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border bg-dark-bg">
              <tr>
                <td className="p-4 text-gray-400 font-medium">Match Score</td>
                <td className={`p-4 font-bold ${candidateA.match_score >= candidateB.match_score ? 'text-green-400' : 'text-gray-300'}`}>{candidateA.match_score}%</td>
                <td className={`p-4 font-bold ${candidateB.match_score >= candidateA.match_score ? 'text-green-400' : 'text-gray-300'}`}>{candidateB.match_score}%</td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">ATS Score</td>
                <td className={`p-4 ${candidateA.ats_score >= candidateB.ats_score ? 'text-white font-bold' : 'text-gray-400'}`}>{candidateA.ats_score}/100</td>
                <td className={`p-4 ${candidateB.ats_score >= candidateA.ats_score ? 'text-white font-bold' : 'text-gray-400'}`}>{candidateB.ats_score}/100</td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">Placement Readiness</td>
                <td className={`p-4 ${candidateA.placement_readiness >= candidateB.placement_readiness ? 'text-white font-bold' : 'text-gray-400'}`}>{candidateA.placement_readiness}/100</td>
                <td className={`p-4 ${candidateB.placement_readiness >= candidateA.placement_readiness ? 'text-white font-bold' : 'text-gray-400'}`}>{candidateB.placement_readiness}/100</td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">Experience Level</td>
                <td className="p-4 text-gray-300 capitalize">{candidateA.experience_level || 'Mid'}</td>
                <td className="p-4 text-gray-300 capitalize">{candidateB.experience_level || 'Mid'}</td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">Top Skills</td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {(candidateA.skills || []).slice(0, 4).map(s => <span key={s} className="px-2 py-0.5 bg-dark-hover rounded text-xs text-gray-300">{s}</span>)}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {(candidateB.skills || []).slice(0, 4).map(s => <span key={s} className="px-2 py-0.5 bg-dark-hover rounded text-xs text-gray-300">{s}</span>)}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">GitHub Repos & Stars</td>
                <td className="p-4 text-gray-300">{candidateA.github_repos} Repos / {candidateA.github_stars} ⭐</td>
                <td className="p-4 text-gray-300">{candidateB.github_repos} Repos / {candidateB.github_stars} ⭐</td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">Salary Expectation</td>
                <td className="p-4 text-gray-300">{candidateA.salary_expectation || '₹120k'}</td>
                <td className="p-4 text-gray-300">{candidateB.salary_expectation || '₹120k'}</td>
              </tr>
              <tr>
                <td className="p-4 text-gray-400 font-medium">Location</td>
                <td className="p-4 text-gray-300">{candidateA.location || 'Remote'}</td>
                <td className="p-4 text-gray-300">{candidateB.location || 'Remote'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* AI Recommendation */}
        <div className="bg-dark-card border border-primary-500/30 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-24 h-24 text-primary-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <h3 className="text-lg font-bold text-white mb-2 flex items-center">
            <svg className="w-5 h-5 text-primary-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            AI Recommendation
          </h3>
          <p className="text-gray-300 relative z-10 leading-relaxed">
            {aiReasoning}
          </p>
          <div className="mt-4 flex gap-3 relative z-10">
            <button 
              onClick={() => isWinnerShortlisted ? removeFromShortlist(winner.id) : setShortlistWinner(winner)}
              className={isWinnerShortlisted ? "py-2 px-6 bg-dark-hover text-white border border-dark-border rounded-lg font-bold text-sm" : "btn-primary py-2 px-6"}
            >
              {isWinnerShortlisted ? 'Saved to Shortlist' : `Shortlist ${winner.first_name}`}
            </button>
            <button 
              onClick={() => onViewProfile && onViewProfile(winner)}
              className="btn-secondary py-2 px-6"
            >
              View {winner.first_name}'s Full Profile
            </button>
          </div>
        </div>

      </div>

      {shortlistWinner && (
        <AddToShortlistModal
          candidates={[shortlistWinner]}
          onClose={() => setShortlistWinner(null)}
        />
      )}
    </Modal>
  );
}
