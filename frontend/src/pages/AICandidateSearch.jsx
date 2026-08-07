import React, { useState, useEffect } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import CandidateProfileModal from '../components/CandidateProfileModal';
import CandidateComparisonModal from '../components/CandidateComparisonModal';
import AddToShortlistModal from '../components/AddToShortlistModal';
import api from '../services/api';

export default function AICandidateSearch() {
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    min_ats: '',
    min_readiness: '',
    min_career_intelligence: '',
    min_github_stars: '',
    min_github_repos: '',
    location: '',
    experience: '',
    open_to_work: '',
    notice_period: '',
    resume_category: '',
    salary_expectation: '',
    degree: '',
    college: '',
    sort: 'Highest Match'
  });

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [showBulkShortlistModal, setShowBulkShortlistModal] = useState(false);

  // Job Context
  const [activeJobs, setActiveJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');

  useEffect(() => {
    // Initial fetch of top candidates and active jobs
    searchCandidates();
    fetchActiveJobs();
  }, []);

  useEffect(() => {
    // Trigger search when selectedJob changes
    searchCandidates();
  }, [selectedJob]);

  const fetchActiveJobs = async () => {
    try {
      const res = await api.get('/jobs/');
      const jobs = res.data.results || res.data || [];
      setActiveJobs(jobs.filter(j => j.status === 'open'));
    } catch (err) {
      console.error('Failed to fetch active jobs', err);
    }
  };

  const searchCandidates = async () => {
    setLoading(true);
    setSelectedForComparison([]); // reset comparison on new search
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (selectedJob) params.append('job_id', selectedJob);
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });

      const res = await api.get(`/ai/search-candidates/?${params.toString()}`);
      setCandidates(res.data.results || []);
    } catch (err) {
      console.error('Failed to fetch candidates', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchCandidates();
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleToggleComparison = (e, candidate) => {
    e.stopPropagation(); // prevent opening profile modal
    if (selectedForComparison.find(c => c.id === candidate.id)) {
      setSelectedForComparison(selectedForComparison.filter(c => c.id !== candidate.id));
    } else {
      setSelectedForComparison([...selectedForComparison, candidate]);
    }
  };

  return (
    <RecruiterLayout>
      <div className="bg-dark-card border border-dark-border rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">AI Candidate Search</h1>
            <p className="text-gray-400 mt-1">Discover top talent using advanced AI matching and filtering.</p>
          </div>
          <div className="mt-4 md:mt-0 flex space-x-3">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary py-2 px-4 flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              {showFilters ? 'Hide Filters' : 'Advanced Filters'}
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSearch} className="mb-6 space-y-4">
          {/* Job Context Dropdown */}
          <div className="flex items-center space-x-4 bg-dark-bg p-3 rounded-xl border border-dark-border">
            <span className="text-gray-400 font-medium whitespace-nowrap">Filter by Job:</span>
            <select 
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="bg-dark-card border-none text-white focus:ring-0 w-full outline-none"
            >
              <option value="">-- All Candidates --</option>
              {activeJobs.map(job => (
                <option key={job.id} value={job.id}>{job.title} ({job.location})</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="block w-full pl-10 pr-24 py-3 border border-dark-border rounded-xl leading-5 bg-dark-bg text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
              placeholder="Search by skills, title, or AI semantic match (e.g. 'Senior Python developer with ML experience')"
            />
            <button
              type="submit"
              className="absolute inset-y-1.5 right-1.5 px-4 bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {showFilters && (
          <div className="bg-dark-bg rounded-xl border border-dark-border p-5 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Advanced Filters</h3>
              <button 
                onClick={() => setFilters({
                  min_ats: '', min_readiness: '', min_career_intelligence: '',
                  min_github_stars: '', min_github_repos: '', location: '',
                  experience: '', open_to_work: '', notice_period: '',
                  resume_category: '', salary_expectation: '', degree: '', college: '', sort: 'Highest Match'
                })}
                className="text-sm text-primary-500 hover:text-primary-400"
              >
                Clear All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* AI Scores & Metrics */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Min ATS Score</label>
                <input type="number" name="min_ats" value={filters.min_ats} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. 80" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Min Readiness</label>
                <input type="number" name="min_readiness" value={filters.min_readiness} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. 70" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Min Career Intelligence</label>
                <input type="number" name="min_career_intelligence" value={filters.min_career_intelligence} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. 85" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Min GitHub Stars</label>
                <input type="number" name="min_github_stars" value={filters.min_github_stars} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. 10" />
              </div>
              
              {/* Demographics & Role */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Location</label>
                <input type="text" name="location" value={filters.location} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. Remote" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Experience Level</label>
                <select name="experience" value={filters.experience} onChange={handleFilterChange} className="input-field py-2">
                  <option value="">Any</option>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid-Level</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead/Manager</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Expected Salary</label>
                <input type="text" name="salary_expectation" value={filters.salary_expectation} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. ₹120k" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Open To Work</label>
                <select name="open_to_work" value={filters.open_to_work} onChange={handleFilterChange} className="input-field py-2">
                  <option value="">Any</option>
                  <option value="true">Yes</option>
                </select>
              </div>

              {/* Education & Other */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Resume Category</label>
                <input type="text" name="resume_category" value={filters.resume_category} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. Engineering" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Degree</label>
                <input type="text" name="degree" value={filters.degree} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. B.Tech" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">College/University</label>
                <input type="text" name="college" value={filters.college} onChange={handleFilterChange} className="input-field py-2" placeholder="e.g. MIT" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Sort By</label>
                <select name="sort" value={filters.sort} onChange={handleFilterChange} className="input-field py-2 border-primary-500/50">
                  <option value="Highest Match">Highest Match</option>
                  <option value="Newest">Newest</option>
                  <option value="Highest ATS">Highest ATS Score</option>
                  <option value="Most Active">Most Active</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : candidates.length === 0 ? (
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-dark-border rounded-lg text-gray-500">
            <div className="text-center max-w-sm">
              <svg className="mx-auto h-12 w-12 text-gray-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-lg font-medium text-white">No candidates found</p>
              <p className="text-sm mt-2 text-gray-400">Try adjusting your search query or filters.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {candidates.map((res, idx) => {
              const c = res.candidate;
              const matchScore = res.score ? Math.round(res.score) : c.match_score;
              const isSelected = selectedForComparison.find(cand => cand.id === c.id);
              
              return (
                <div key={c.id || idx} className={`bg-dark-bg border ${isSelected ? 'border-primary-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'border-dark-border'} rounded-xl p-5 hover:border-primary-500/50 transition-colors group cursor-pointer relative`} onClick={() => setSelectedCandidate(c)}>
                  
                  {/* Compare Checkbox */}
                  <div className="absolute top-4 right-4 z-10" onClick={(e) => handleToggleComparison(e, c)}>
                    <div className={`w-5 h-5 rounded flex items-center justify-center border ${isSelected ? 'bg-primary-500 border-primary-500 text-white' : 'border-gray-500 text-transparent hover:border-primary-400'}`}>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                  </div>

                  <div className="flex justify-between items-start mb-4 pr-8">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full bg-dark-hover flex items-center justify-center text-xl font-bold text-gray-300">
                        {c.first_name ? c.first_name[0] : 'C'}
                      </div>
                      <div>
                        <h3 className="text-white font-semibold group-hover:text-primary-400 transition-colors">
                          {c.first_name} {c.last_name}
                        </h3>
                        <p className="text-sm text-primary-500">{c.title}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-primary-500/20 text-primary-400 border border-primary-500/30">
                        {matchScore}% Overall Match
                      </span>
                      <span className="text-xs text-gray-500 mt-1">{[c.city, c.country].filter(Boolean).join(', ') || c.location || 'Remote'}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-400 line-clamp-2 mb-4">
                    {c.bio}
                  </p>
                  
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">AI Match Breakdown</h4>
                    {res.breakdown ? (
                      <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                        {[
                          { label: 'Skills', score: res.breakdown.skills },
                          { label: 'Experience', score: res.breakdown.experience },
                          { label: 'Projects', score: res.breakdown.projects },
                          { label: 'Education', score: res.breakdown.education },
                          { label: 'Resume', score: res.breakdown.resume },
                          { label: 'GitHub', score: res.breakdown.github }
                        ].map(item => (
                          <div key={item.label} className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">{item.label}</span>
                            <div className="flex items-center">
                              <div className="w-16 bg-dark-hover rounded-full h-1.5 mr-2">
                                <div 
                                  className={`h-1.5 rounded-full ${item.score > 85 ? 'bg-green-500' : item.score > 65 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                  style={{ width: `${item.score}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-medium text-white">{item.score}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 border-t border-dark-border pt-4">
                        <div className="text-center">
                          <p className="text-xs text-gray-500">ATS Score</p>
                          <p className="text-sm font-semibold text-white">{c.ats_score}</p>
                        </div>
                        <div className="text-center border-l border-dark-border">
                          <p className="text-xs text-gray-500">Readiness</p>
                          <p className="text-sm font-semibold text-white">{c.placement_readiness}</p>
                        </div>
                        <div className="text-center border-l border-dark-border">
                          <p className="text-xs text-gray-500">GitHub Stars</p>
                          <p className="text-sm font-semibold text-white">{c.github_stars}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-dark-border">
                    <span className="text-xs text-gray-500 font-medium w-full mb-1">Top Skills:</span>
                    {(c.skills || []).slice(0, 4).map(skill => (
                      <span key={skill} className="px-2 py-1 bg-dark-hover text-gray-300 rounded text-xs">
                        {skill}
                      </span>
                    ))}
                    {(c.skills && c.skills.length > 4) && (
                      <span className="px-2 py-1 bg-dark-hover text-gray-500 rounded text-xs">
                        +{c.skills.length - 4} more
                      </span>
                    )}
                  </div>
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedCandidate(c); }}
                    className="w-full mt-4 py-2 border border-primary-500/30 text-primary-400 bg-primary-500/10 hover:bg-primary-500/20 rounded-lg text-sm font-bold transition-colors"
                  >
                    View AI Profile
                  </button>
                </div>);
            })}
          </div>
        )}
      </div>

      {selectedCandidate && (
        <CandidateProfileModal 
          candidate={selectedCandidate} 
          onClose={() => setSelectedCandidate(null)} 
        />
      )}

      {/* Sticky Comparison Banner */}
      {selectedForComparison.length > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-dark-card border border-primary-500 shadow-[0_10px_30px_rgba(59,130,246,0.3)] rounded-full px-6 py-3 flex items-center space-x-6 z-50">
          <div className="flex -space-x-2">
            {selectedForComparison.map((c, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-dark-hover border-2 border-dark-card flex items-center justify-center text-xs font-bold text-gray-300">
                {c.first_name[0]}
              </div>
            ))}
            {selectedForComparison.length === 1 && (
              <div className="w-8 h-8 rounded-full bg-dark-bg border-2 border-dark-card border-dashed flex items-center justify-center text-xs font-bold text-gray-500">
                ?
              </div>
            )}
          </div>
          <span className="text-white font-medium text-sm">
            {selectedForComparison.length} Candidate{selectedForComparison.length > 1 ? 's' : ''} Selected
          </span>
          
          <div className="flex space-x-2 border-l border-dark-border pl-4">
            <button 
              disabled={selectedForComparison.length < 2}
              onClick={() => {
                if (selectedForComparison.length > 2) {
                  alert("Please select exactly 2 candidates to compare.");
                  return;
                }
                setShowComparisonModal(true);
              }}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${selectedForComparison.length === 2 ? 'bg-primary-500 text-white hover:bg-primary-600' : 'bg-dark-hover text-gray-500 cursor-not-allowed'}`}
            >
              Compare Now
            </button>
            <button 
              onClick={() => setShowBulkShortlistModal(true)}
              className="px-4 py-1.5 bg-dark-bg border border-dark-border text-white hover:bg-dark-hover rounded-full text-sm font-bold transition-colors"
            >
              Bulk Shortlist
            </button>
          </div>

          <button 
            onClick={() => setSelectedForComparison([])}
            className="text-gray-400 hover:text-white transition-colors ml-4"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      )}

      {showComparisonModal && selectedForComparison.length === 2 && (
        <CandidateComparisonModal
          candidateA={selectedForComparison[0]}
          candidateB={selectedForComparison[1]}
          onClose={() => setShowComparisonModal(false)}
          onViewProfile={(c) => {
            setSelectedCandidate(c);
            setShowComparisonModal(false);
          }}
        />
      )}

      {showBulkShortlistModal && (
        <AddToShortlistModal
          candidates={selectedForComparison}
          onClose={() => {
            setShowBulkShortlistModal(false);
            setSelectedForComparison([]);
          }}
        />
      )}
    </RecruiterLayout>
  );
}
