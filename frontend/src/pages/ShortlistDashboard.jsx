import React, { useState, useMemo } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import { useShortlist } from '../context/ShortlistContext';
import CandidateProfileModal from '../components/CandidateProfileModal';

const FOLDERS = ['All', 'Favorites', 'Frontend', 'Backend', 'AI', 'Cloud'];

export default function ShortlistDashboard() {
  const { shortlist, removeFromShortlist } = useShortlist();
  
  const [activeFolder, setActiveFolder] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Filter logic
  const displayedCandidates = useMemo(() => {
    return shortlist.filter(item => {
      if (activeFolder !== 'All' && item.folder !== activeFolder) return false;
      if (search) {
        const q = search.toLowerCase();
        const cand = item.candidate;
        const matchesName = (cand.first_name + ' ' + cand.last_name).toLowerCase().includes(q);
        const matchesTags = item.tags.some(t => t.toLowerCase().includes(q));
        return matchesName || matchesTags;
      }
      return true;
    }).sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
  }, [shortlist, activeFolder, search]);

  const handleExportCSV = () => {
    if (displayedCandidates.length === 0) return alert("No candidates to export.");

    const headers = ['First Name', 'Last Name', 'Title', 'Folder', 'Color', 'Tags', 'Notes', 'Match Score', 'ATS Score'];
    const rows = displayedCandidates.map(item => {
      const c = item.candidate;
      return [
        c.first_name,
        c.last_name,
        c.title,
        item.folder,
        item.color,
        item.tags.join('; '),
        item.notes.replace(/,/g, ' '), // strip commas for basic CSV
        c.match_score,
        c.ats_score
      ].join(',');
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `shortlist_${activeFolder.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <RecruiterLayout>
      <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-8rem)]">
        
        {/* Sidebar: Folders */}
        <div className="w-full md:w-64 flex-shrink-0 bg-dark-card border border-dark-border rounded-xl p-4 flex flex-col">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">Folders</h2>
          <div className="space-y-1 flex-1 overflow-y-auto">
            {FOLDERS.map(f => {
              const count = f === 'All' ? shortlist.length : shortlist.filter(i => i.folder === f).length;
              return (
                <button
                  key={f}
                  onClick={() => setActiveFolder(f)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeFolder === f ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:bg-dark-hover hover:text-white'}`}
                >
                  <span className="flex items-center">
                    {f === 'Favorites' ? (
                      <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    ) : (
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                    )}
                    {f}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${activeFolder === f ? 'bg-primary-500/30' : 'bg-dark-bg'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-dark-card border border-dark-border rounded-xl flex flex-col overflow-hidden">
          {/* Top Bar */}
          <div className="p-4 border-b border-dark-border flex flex-col sm:flex-row justify-between items-center gap-4">
            <h1 className="text-xl font-bold text-white flex items-center">
              {activeFolder} Candidates
              <span className="ml-3 px-2.5 py-0.5 rounded-full bg-dark-hover text-xs font-medium text-gray-400">
                {displayedCandidates.length}
              </span>
            </h1>
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <svg className="w-5 h-5 absolute left-3 top-2.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  type="text"
                  placeholder="Search name or tag..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-primary-500 focus:outline-none"
                />
              </div>
              <button onClick={handleExportCSV} className="btn-secondary py-2 px-4 flex items-center text-sm">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Export
              </button>
            </div>
          </div>

          {/* Candidates Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            {displayedCandidates.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <svg className="w-16 h-16 mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <p className="text-lg font-medium text-white">No candidates found in {activeFolder}</p>
                <p className="text-sm mt-1">Shortlist candidates from the AI Candidate Search page.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {displayedCandidates.map(item => {
                  const c = item.candidate;
                  // Map color names to tailwind classes
                  const colorMap = {
                    'Red': 'bg-red-500', 'Green': 'bg-green-500', 'Blue': 'bg-blue-500',
                    'Yellow': 'bg-yellow-500', 'Purple': 'bg-purple-500', 'Gray': 'bg-gray-500'
                  };
                  const colorClass = colorMap[item.color] || 'bg-gray-500';

                  return (
                    <div key={c.id} className="bg-dark-bg border border-dark-border rounded-xl p-4 flex flex-col relative group">
                      
                      <button 
                        onClick={() => removeFromShortlist(c.id)}
                        className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        title="Remove from shortlist"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>

                      <div className="flex items-start cursor-pointer" onClick={() => setSelectedCandidate(c)}>
                        <div className="relative">
                          <div className="w-12 h-12 rounded-full bg-dark-hover flex items-center justify-center text-xl font-bold text-gray-300">
                            {c.first_name[0]}
                          </div>
                          <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-dark-bg ${colorClass}`}></div>
                        </div>
                        <div className="ml-4 flex-1">
                          <h3 className="text-white font-bold group-hover:text-primary-400 transition-colors">{c.first_name} {c.last_name}</h3>
                          <p className="text-xs text-gray-400 mb-1">{c.title}</p>
                          <div className="flex items-center text-xs text-gray-500">
                            <span className="text-primary-400 font-medium mr-2">{c.match_score}% Match</span>
                            <span>•</span>
                            <span className="ml-2 capitalize">{item.folder}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-dark-border pt-4">
                        {item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {item.tags.map(t => (
                              <span key={t} className="px-2 py-0.5 bg-dark-hover rounded text-[10px] text-gray-300 uppercase tracking-wider">{t}</span>
                            ))}
                          </div>
                        )}
                        {item.notes ? (
                          <p className="text-xs text-gray-400 italic line-clamp-2 leading-relaxed bg-dark-card p-2 rounded border border-dark-border/50">
                            "{item.notes}"
                          </p>
                        ) : (
                          <p className="text-xs text-gray-600 italic">No notes added.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {selectedCandidate && (
        <CandidateProfileModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}
    </RecruiterLayout>
  );
}
