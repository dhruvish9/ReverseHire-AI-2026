import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';
import { ArrowLeft, Save, Sparkles, AlertCircle, X, Check, Users } from 'lucide-react';
import CandidateProfileModal from '../components/CandidateProfileModal';

export default function JobEditorPage() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { profile } = useAuth();

  useEffect(() => {
    if (profile && !profile.company) {
      alert("You must create a Company Profile before posting a job.");
      navigate('/recruiter/company');
    }
  }, [profile, navigate]);

  const [formData, setFormData] = useState({
    title: '',
    status: 'draft',
    experience_level: 'mid',
    workplace_type: 'remote',
    location: '',
    salary_range: '',
    deadline: '',
    description: '',
    responsibilities: '',
    requirements: '',
    preferred_qualifications: '',
    skills: []
  });

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  
  // Recommendations state
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // AI Options state
  const [aiOptions, setAiOptions] = useState([]);
  const [showAiOptions, setShowAiOptions] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetchJob();
    }
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${id}/`);
      setFormData({
        ...res.data,
        deadline: res.data.deadline || '',
        skills: res.data.skills || []
      });
    } catch (err) {
      console.error('Error fetching job', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateAI = async () => {
    if (!formData.title) {
      alert("Please enter a Job Title first.");
      return;
    }
    
    setGeneratingAI(true);
    try {
      const res = await api.post('/ai/generate-job/', { title: formData.title });
      if (Array.isArray(res.data) && res.data.length > 0) {
        setAiOptions(res.data);
        setShowAiOptions(true);
      } else if (res.data.description) {
        // Fallback for single object
        applyAIOption(res.data);
      }
    } catch (err) {
      console.error("AI Generation failed", err);
      alert("Failed to generate job description.");
    } finally {
      setGeneratingAI(false);
    }
  };

  const applyAIOption = (option) => {
    setFormData(prev => ({
      ...prev,
      description: option.description || '',
      responsibilities: option.responsibilities || '',
      requirements: option.requirements || '',
      preferred_qualifications: option.preferred_qualifications || '',
      skills: option.skills || []
    }));
    setShowAiOptions(false);
  };

  // Smart Skills Logic
  const smartSkillMap = {
    'python': ['Django', 'FastAPI', 'REST API', 'Git', 'SQL'],
    'react': ['TypeScript', 'Next.js', 'Redux', 'Tailwind CSS', 'Git'],
    'node': ['Express', 'TypeScript', 'MongoDB', 'REST API', 'Docker'],
    'aws': ['Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Linux'],
  };

  const handleAddSkill = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault();
      const val = skillInput.trim();
      if (!val) return;
      
      let newSkills = [...formData.skills, val];
      
      // Smart check
      const lowerVal = val.toLowerCase();
      if (smartSkillMap[lowerVal]) {
        const smartSuggestions = smartSkillMap[lowerVal].filter(s => !newSkills.includes(s));
        if (smartSuggestions.length > 0) {
          // Auto add them
          newSkills = [...newSkills, ...smartSuggestions];
        }
      }
      
      setFormData(prev => ({ ...prev, skills: Array.from(new Set(newSkills)) }));
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const saveJob = async () => {
    setSaving(true);
    try {
      const dataToSave = { ...formData };
      if (dataToSave.deadline === "") {
        dataToSave.deadline = null;
      }
      
      let savedJob;
      if (isEditing) {
        const res = await api.put(`/jobs/${id}/`, dataToSave);
        savedJob = res.data;
      } else {
        const res = await api.post('/jobs/', dataToSave);
        savedJob = res.data;
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      console.error('Error saving job', err);
      alert('Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const loadRecommendations = async () => {
    if (!isEditing) {
      alert("Please save the job first to get recommendations.");
      return;
    }
    setShowRecommendations(true);
    setLoadingRecs(true);
    try {
      const res = await api.get(`/jobs/${id}/recommendations/`);
      setRecommendations(res.data.recommendations);
    } catch (err) {
      console.error("Failed to load recommendations", err);
    } finally {
      setLoadingRecs(false);
    }
  };

  if (loading) return <RecruiterLayout><div className="text-white p-8">Loading...</div></RecruiterLayout>;

  return (
    <RecruiterLayout>
      <div className="max-w-5xl mx-auto pb-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button onClick={() => navigate(-1)} className="mr-4 p-2 text-gray-400 hover:text-white bg-dark-card border border-dark-border rounded-lg transition-colors">
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-2xl font-bold text-white">
              {isEditing ? 'Edit Job Posting' : 'Create Job Posting'}
            </h1>
          </div>
          
          <div className="flex space-x-3">
            {isEditing && (
              <button 
                onClick={loadRecommendations}
                className="bg-dark-card hover:bg-dark-hover border border-dark-border text-primary-400 px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
              >
                <Users size={16} className="mr-2" />
                Auto-Recommend
              </button>
            )}
            <button 
              onClick={saveJob}
              disabled={saving}
              className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center shadow-lg shadow-primary-500/20 disabled:opacity-50"
            >
              <Save size={16} className="mr-2" />
              {saving ? 'Saving...' : 'Save Job'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Core Details</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Job Title</label>
                  <div className="flex space-x-2">
                    <input 
                      type="text" 
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g. Senior Python Developer"
                      className="flex-1 bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors"
                    />
                    <button 
                      onClick={handleGenerateAI}
                      disabled={generatingAI}
                      className="bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500/30 px-4 py-2.5 rounded-lg font-medium flex items-center transition-colors whitespace-nowrap"
                    >
                      <Sparkles size={16} className={`mr-2 ${generatingAI ? 'animate-spin' : ''}`} />
                      {generatingAI ? 'Generating...' : 'AI Generate'}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Enter a title and click AI Generate to instantly write the job description.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                  <textarea 
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Responsibilities</label>
                  <textarea 
                    name="responsibilities"
                    value={formData.responsibilities}
                    onChange={handleChange}
                    rows="4"
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Requirements</label>
                  <textarea 
                    name="requirements"
                    value={formData.requirements}
                    onChange={handleChange}
                    rows="4"
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Required Skills</h2>
                <span className="text-xs text-primary-400 flex items-center bg-primary-400/10 px-2 py-1 rounded-full border border-primary-400/20">
                  <Sparkles size={12} className="mr-1" /> Smart Suggestions Active
                </span>
              </div>
              
              <div className="flex space-x-2 mb-4">
                <input 
                  type="text" 
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                  placeholder="e.g. Python (Press Enter)"
                  className="flex-1 bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors"
                />
                <button onClick={handleAddSkill} className="bg-dark-bg border border-dark-border hover:bg-dark-hover px-4 rounded-lg text-white font-medium transition-colors">
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill, idx) => (
                  <div key={idx} className="bg-primary-500/20 border border-primary-500/30 text-primary-300 px-3 py-1.5 rounded-full flex items-center text-sm font-medium">
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="ml-2 text-primary-400 hover:text-white transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {formData.skills.length === 0 && (
                  <p className="text-sm text-gray-500">No skills added yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-6">
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
                  <select 
                    name="status" 
                    value={formData.status} 
                    onChange={handleChange}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors appearance-none"
                  >
                    <option value="draft">Draft (Hidden)</option>
                    <option value="open">Open (Published)</option>
                    <option value="closed">Closed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Workplace Type</label>
                  <select 
                    name="workplace_type" 
                    value={formData.workplace_type} 
                    onChange={handleChange}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors appearance-none"
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Experience Level</label>
                  <select 
                    name="experience_level" 
                    value={formData.experience_level} 
                    onChange={handleChange}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors appearance-none"
                  >
                    <option value="entry">Entry Level</option>
                    <option value="mid">Mid-Level</option>
                    <option value="senior">Senior</option>
                    <option value="lead">Lead/Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Location</label>
                  <input 
                    type="text" 
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Salary Range (Optional)</label>
                  <input 
                    type="text" 
                    name="salary_range"
                    value={formData.salary_range}
                    onChange={handleChange}
                    placeholder="e.g. ₹120k - ₹150k"
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Application Deadline</label>
                  <input 
                    type="date" 
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>
            </div>
            
            {isEditing && (
              <div className="bg-gradient-to-br from-primary-900/40 to-dark-card border border-primary-500/30 rounded-xl p-6">
                <h3 className="text-white font-semibold flex items-center mb-2">
                  <Sparkles size={16} className="text-primary-400 mr-2" />
                  Auto-Match Active
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  ReverseHire AI is continuously scanning the verified candidate pool for engineers matching this job's unique skill profile.
                </p>
                <button onClick={loadRecommendations} className="w-full bg-primary-600/20 hover:bg-primary-600/40 border border-primary-500/50 text-primary-300 py-2 rounded-lg font-medium transition-colors text-sm">
                  View Top Matches Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auto Recommendations Modal */}
      {showRecommendations && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-dark-card border border-dark-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-dark-border flex justify-between items-center bg-dark-bg/50">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center">
                  <Sparkles size={20} className="text-primary-400 mr-2" />
                  AI Candidate Recommendations
                </h2>
                <p className="text-sm text-gray-400 mt-1">Top matches for "{formData.title}" based on semantic similarity</p>
              </div>
              <button onClick={() => setShowRecommendations(false)} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-dark-hover transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {loadingRecs ? (
                <div className="flex flex-col items-center justify-center h-48 text-primary-400">
                  <Sparkles size={32} className="animate-pulse mb-4" />
                  <p>Analyzing candidate pool...</p>
                </div>
              ) : recommendations.length === 0 ? (
                <div className="text-center text-gray-400 py-12">No candidates matched the criteria yet.</div>
              ) : (
                <div className="space-y-4">
                  {recommendations.map((rec, idx) => (
                    <div key={idx} className="bg-dark-bg border border-dark-border rounded-xl p-4 flex items-center justify-between hover:border-primary-500/50 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                            {rec.candidate.user.first_name?.[0] || 'C'}
                          </div>
                          <div className="absolute -bottom-1 -right-1 bg-dark-bg rounded-full p-0.5">
                            <CheckCircle size={14} className="text-green-400 fill-green-400/20" />
                          </div>
                        </div>
                        <div>
                          <h4 className="text-white font-medium">
                            {rec.candidate.user.first_name} {rec.candidate.user.last_name}
                          </h4>
                          <p className="text-sm text-gray-400">{rec.candidate.title || 'Software Engineer'} • {[rec.candidate.city, rec.candidate.country].filter(Boolean).join(', ') || rec.candidate.location || 'Remote'}</p>
                          <div className="flex gap-2 mt-2">
                            {rec.candidate.skills.slice(0, 3).map(skill => (
                              <span key={skill} className="text-xs bg-dark-card border border-dark-border px-2 py-0.5 rounded text-gray-300">
                                {skill}
                              </span>
                            ))}
                            {rec.candidate.skills.length > 3 && (
                              <span className="text-xs text-gray-500">+{rec.candidate.skills.length - 3}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="bg-primary-500/10 border border-primary-500/30 text-primary-400 px-3 py-1 rounded-full font-bold text-sm mb-3">
                          {rec.score}% Match
                        </div>
                        <button 
                          onClick={() => setSelectedCandidate(rec.candidate)}
                          className="text-sm bg-white text-black hover:bg-gray-200 px-4 py-1.5 rounded-lg font-medium transition-colors"
                        >
                          View Profile
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Options Modal */}
      {showAiOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-dark-card border border-dark-border rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-dark-border flex justify-between items-center bg-dark-bg/50">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center">
                  <Sparkles size={20} className="text-primary-400 mr-2" />
                  AI Generated Options
                </h2>
                <p className="text-sm text-gray-400 mt-1">Select the best job description option for your role</p>
              </div>
              <button onClick={() => setShowAiOptions(false)} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-dark-hover transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-dark-bg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {aiOptions.map((opt, idx) => (
                  <div key={idx} className="bg-dark-card border border-dark-border rounded-xl p-5 hover:border-primary-500/50 transition-colors flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-3 text-primary-400 border-b border-dark-border pb-2">
                      {opt.option_title || `Option ${idx + 1}`}
                    </h3>
                    
                    <div className="flex-1 space-y-4 text-sm text-gray-300">
                      <div>
                        <strong className="text-gray-400 block mb-1">Description:</strong>
                        <p className="line-clamp-3">{opt.description}</p>
                      </div>
                      
                      <div>
                        <strong className="text-gray-400 block mb-1">Skills Included:</strong>
                        <div className="flex flex-wrap gap-1">
                          {opt.skills?.slice(0, 5).map((s, i) => (
                            <span key={i} className="text-xs bg-dark-bg border border-dark-border px-2 py-0.5 rounded">{s}</span>
                          ))}
                          {opt.skills?.length > 5 && <span className="text-xs text-gray-500">+{opt.skills.length - 5}</span>}
                        </div>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => applyAIOption(opt)}
                      className="mt-6 w-full bg-primary-600 hover:bg-primary-500 text-white py-2 rounded-lg font-medium transition-colors"
                    >
                      Use This Option
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {selectedCandidate && (
        <CandidateProfileModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}
    </RecruiterLayout>
  );
}

// Inline CheckCircle component for the avatar badge since it wasn't imported from lucide-react in the top block
const CheckCircle = ({ size, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);
