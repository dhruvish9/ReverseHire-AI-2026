import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  setStep, updateProfileData, updateSkills, setEducations, setProjects, setCertifications
} from '../../store/onboardingSlice';
import { authService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, ChevronRight, ChevronLeft, UploadCloud, Sparkles, AlertCircle } from 'lucide-react';
import { FaGithub, FaLinkedin, FaBriefcase } from 'react-icons/fa';

const TOTAL_STEPS = 9;

export default function CandidateOnboarding() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentStep, profile_data, skills, educations, projects, certifications } = useSelector((state) => state.onboarding);
  const { refreshProfile } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const saveStepToBackend = async (stepOverride) => {
    try {
      setLoading(true);
      await authService.saveOnboardingStep({
        step: stepOverride || currentStep,
        profile_data,
        skills,
        educations,
        projects,
        certifications
      });
    } catch (e) {
      console.error('Failed to autosave step', e);
    } finally {
      setLoading(false);
    }
  };

  const validateStep = () => {
    setErrorMsg('');
    if (currentStep === 2) {
      if (!profile_data.first_name || !profile_data.last_name || !profile_data.title || !profile_data.city || !profile_data.country) {
        setErrorMsg('All Personal Information fields are required.');
        return false;
      }
    }
    if (currentStep === 3) {
      if (educations.length === 0 || !educations[0].college_name || !educations[0].degree || !educations[0].graduation_year) {
        setErrorMsg('Please provide at least one complete Education entry.');
        return false;
      }
    }
    if (currentStep === 4) {
      if (!profile_data.desired_job_role || !profile_data.salary_expectation || !profile_data.work_model) {
        setErrorMsg('All Career Preferences fields are required.');
        return false;
      }
    }
    if (currentStep === 5) {
      if (skills.length === 0) {
        setErrorMsg('Please select at least one skill.');
        return false;
      }
    }
    return true;
  };

  const handleNext = async () => {
    if (!validateStep()) return;
    
    if (currentStep < TOTAL_STEPS) {
      await saveStepToBackend(currentStep + 1);
      dispatch(setStep(currentStep + 1));
    }
  };

  const handleSkip = async () => {
    setErrorMsg('');
    if (currentStep < TOTAL_STEPS) {
      await saveStepToBackend(currentStep + 1);
      dispatch(setStep(currentStep + 1));
    } else if (currentStep === TOTAL_STEPS) {
      // Allow skipping step 9 and completing onboarding
      setLoading(true);
      try {
        await authService.saveOnboardingStep({
          step: 9,
          profile_data: profile_data, // don't require anything else
          skills,
          educations,
          projects,
          certifications,
        });
        await refreshProfile();
        navigate('/dashboard');
      } catch (e) {
        console.error('Error completing profile:', e);
        setErrorMsg('Could not complete profile. Please check your connection and try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePrev = () => {
    setErrorMsg('');
    if (currentStep > 1) {
      dispatch(setStep(currentStep - 1));
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setAiLoading(true);
    setAiProgress(10);
    
    try {
      const { candidateService } = await import('../../services/api');
      setAiProgress(30);
      await candidateService.uploadResume(file);
      setAiProgress(80);
      // Simulate last steps completing
      setTimeout(() => {
        setAiProgress(100);
        setTimeout(() => {
          setAiLoading(false);
          dispatch(setStep(currentStep + 1));
        }, 800);
      }, 500);
    } catch (err) {
      console.error('Resume upload failed:', err);
      setAiLoading(false);
      setErrorMsg('Resume upload failed. You can skip this step and continue.');
    }
  };

  const handleComplete = async () => {
    // Only check the absolute minimum mandatory fields
    if (!profile_data.first_name || !profile_data.last_name) {
      setErrorMsg('Please go back and provide your first and last name (Step 2).');
      return;
    }
    if (educations.length === 0 || !educations[0].college_name) {
      setErrorMsg('Please go back and add your education (Step 3).');
      return;
    }
    if (skills.length === 0) {
      setErrorMsg('Please go back and select at least one skill (Step 5).');
      return;
    }
    
    setLoading(true);
    try {
      // Save with step=9 which triggers onboarding_completed=True in the serializer
      await authService.saveOnboardingStep({
        step: 9,
        profile_data: {
          ...profile_data,
          skills, // Also save skills in profile_data for the serializer to pick up
        },
        skills,
        educations,
        projects,
        certifications,
      });
      await refreshProfile();
      navigate('/dashboard');
    } catch (e) {
      console.error('Error completing profile:', e);
      setErrorMsg('Could not complete profile. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateArrayField = (arrayType, index, field, value) => {
    const arr = arrayType === 'educations' ? [...educations] : arrayType === 'projects' ? [...projects] : [...certifications];
    if (!arr[index]) arr[index] = {};
    arr[index] = { ...arr[index], [field]: value };
    
    if (arrayType === 'educations') dispatch(setEducations(arr));
    if (arrayType === 'projects') dispatch(setProjects(arr));
    if (arrayType === 'certifications') dispatch(setCertifications(arr));
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="text-center space-y-6 py-10">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 to-accent-cyan rounded-full flex items-center justify-center shadow-premium-glow">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-black text-white">Welcome to ReverseHire AI</h2>
            <p className="text-xl text-gray-300">Let's build your AI Talent Profile.</p>
            <p className="text-sm font-semibold text-primary-400">Estimated Time: 2–3 Minutes</p>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Personal Information <span className="text-rose-400 text-sm">*Required</span></h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="First Name" className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.first_name || ''} onChange={(e) => dispatch(updateProfileData({first_name: e.target.value}))} />
              <input type="text" placeholder="Last Name" className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.last_name || ''} onChange={(e) => dispatch(updateProfileData({last_name: e.target.value}))} />
              <input type="text" placeholder="Professional Headline" className="w-full md:col-span-2 px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.title || ''} onChange={(e) => dispatch(updateProfileData({title: e.target.value}))} />
              <input type="text" placeholder="City" className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.city || ''} onChange={(e) => dispatch(updateProfileData({city: e.target.value}))} />
              <input type="text" placeholder="Country" className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.country || ''} onChange={(e) => dispatch(updateProfileData({country: e.target.value}))} />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Education <span className="text-rose-400 text-sm">*Required</span></h3>
            <div className="p-6 rounded-2xl border border-dark-border bg-dark-bg flex flex-col gap-4">
              <input type="text" placeholder="University Name" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={educations[0]?.college_name || ''} onChange={(e) => updateArrayField('educations', 0, 'college_name', e.target.value)} />
              <input type="text" placeholder="Degree (e.g. B.Tech Computer Science)" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={educations[0]?.degree || ''} onChange={(e) => updateArrayField('educations', 0, 'degree', e.target.value)} />
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="Graduation Year" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                  value={educations[0]?.graduation_year || ''} onChange={(e) => updateArrayField('educations', 0, 'graduation_year', e.target.value)} />
                <input type="text" placeholder="CGPA" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                  value={educations[0]?.cgpa || ''} onChange={(e) => updateArrayField('educations', 0, 'cgpa', e.target.value)} />
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Career Preferences <span className="text-rose-400 text-sm">*Required</span></h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Desired Job Role" className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.desired_job_role || ''} onChange={(e) => dispatch(updateProfileData({desired_job_role: e.target.value}))} />
              <input type="text" placeholder="Expected Salary (e.g. $150k)" className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white" 
                value={profile_data.salary_expectation || ''} onChange={(e) => dispatch(updateProfileData({salary_expectation: e.target.value}))} />
              <select className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white"
                value={profile_data.work_model || ''} onChange={(e) => dispatch(updateProfileData({work_model: e.target.value}))}>
                <option value="">Preferred Work Model</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
              </select>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Skills Mapping <span className="text-rose-400 text-sm">*Required</span></h3>
            <p className="text-sm text-gray-400">Select skills that will be vectorized by our AI models.</p>
            <div className="flex flex-wrap gap-3">
              {['Python', 'React', 'TypeScript', 'TensorFlow', 'Docker', 'Kubernetes', 'Django', 'GraphQL', 'AWS', 'Node.js', 'PostgreSQL', 'Machine Learning'].map(skill => (
                <button key={skill} onClick={() => {
                  if (skills.includes(skill)) dispatch(updateSkills(skills.filter(s => s !== skill)));
                  else dispatch(updateSkills([...skills, skill]));
                }} className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${skills.includes(skill) ? 'bg-primary-500/20 text-primary-400 border-primary-500/50' : 'bg-dark-bg text-gray-400 border-dark-border hover:border-gray-600'}`}>
                  {skill}
                </button>
              ))}
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Projects <span className="text-gray-500 text-sm font-normal">(Optional)</span></h3>
            <div className="p-6 rounded-2xl border border-dark-border bg-dark-bg flex flex-col gap-4">
              <input type="text" placeholder="Project Name" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={projects[0]?.project_name || ''} onChange={(e) => updateArrayField('projects', 0, 'project_name', e.target.value)} />
              <textarea placeholder="Description" rows={3} className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={projects[0]?.description || ''} onChange={(e) => updateArrayField('projects', 0, 'description', e.target.value)} />
              <input type="text" placeholder="GitHub Repository URL" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={projects[0]?.github_url || ''} onChange={(e) => updateArrayField('projects', 0, 'github_url', e.target.value)} />
            </div>
          </div>
        );
      case 7:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Certifications <span className="text-gray-500 text-sm font-normal">(Optional)</span></h3>
            <div className="p-6 rounded-2xl border border-dark-border bg-dark-bg flex flex-col gap-4">
              <input type="text" placeholder="Certification Name" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={certifications[0]?.name || ''} onChange={(e) => updateArrayField('certifications', 0, 'name', e.target.value)} />
              <input type="text" placeholder="Issuing Organization" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={certifications[0]?.organization || ''} onChange={(e) => updateArrayField('certifications', 0, 'organization', e.target.value)} />
              <input type="text" placeholder="Credential URL" className="w-full px-4 py-3 rounded-xl bg-dark-card border border-dark-border text-white" 
                value={certifications[0]?.credential_url || ''} onChange={(e) => updateArrayField('certifications', 0, 'credential_url', e.target.value)} />
            </div>
          </div>
        );
      case 8:
        if (aiLoading) {
          return (
            <div className="text-center py-10 space-y-8">
              <div className="w-24 h-24 mx-auto border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              <h3 className="text-2xl font-black text-white">AI Pipeline Running...</h3>
              <div className="max-w-md mx-auto space-y-3 text-left">
                <p className={`flex items-center gap-2 ${aiProgress > 20 ? 'text-emerald-400' : 'text-gray-500'}`}><CheckCircle2 className="w-5 h-5"/> PDF Parsing & NLP Extraction</p>
                <p className={`flex items-center gap-2 ${aiProgress > 40 ? 'text-emerald-400' : 'text-gray-500'}`}><CheckCircle2 className="w-5 h-5"/> Category Prediction Model</p>
                <p className={`flex items-center gap-2 ${aiProgress > 60 ? 'text-emerald-400' : 'text-gray-500'}`}><CheckCircle2 className="w-5 h-5"/> Score Calibration</p>
                <p className={`flex items-center gap-2 ${aiProgress > 80 ? 'text-emerald-400' : 'text-gray-500'}`}><CheckCircle2 className="w-5 h-5"/> Placement Readiness Analytics</p>
                <p className={`flex items-center gap-2 ${aiProgress >= 100 ? 'text-emerald-400' : 'text-gray-500'}`}><CheckCircle2 className="w-5 h-5"/> Generating Ollama Career Roadmap</p>
              </div>
            </div>
          );
        }
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white text-center">Upload Resume</h3>
            <p className="text-center text-gray-400">Our NLP engine will extract skills and trigger the ML pipeline automatically.</p>
            <div className="relative mt-8 border-2 border-dashed border-primary-500/50 rounded-3xl bg-primary-500/5 hover:bg-primary-500/10 transition-colors p-12 text-center group cursor-pointer">
              <input type="file" onChange={handleResumeUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.doc,.docx" />
              <UploadCloud className="w-12 h-12 text-primary-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <p className="text-lg font-bold text-white">Drag & drop your PDF resume</p>
              <p className="text-sm text-gray-400 mt-2">Maximum file size: 5MB</p>
            </div>
          </div>
        );
      case 9:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Connect Professional Accounts</h3>
            <p className="text-sm text-gray-400">Add your GitHub URL to power our GitHub Scraper for deep repository analysis.</p>
            <div className="space-y-4">
              <div className="w-full flex items-center justify-between p-4 rounded-2xl bg-dark-bg border border-dark-border focus-within:border-emerald-500/50">
                <div className="flex items-center gap-3 w-full">
                  <FaGithub className="w-6 h-6 text-white shrink-0"/> 
                  <input 
                    type="url" 
                    placeholder="https://github.com/username" 
                    value={profile_data.github_url || ''}
                    onChange={(e) => dispatch(updateProfileData({github_url: e.target.value}))}
                    className="bg-transparent border-none outline-none text-white w-full text-sm font-semibold"
                  />
                </div>
              </div>
              <div className="w-full flex items-center justify-between p-4 rounded-2xl bg-dark-bg border border-dark-border focus-within:border-[#0a66c2]/50">
                <div className="flex items-center gap-3 w-full">
                  <FaLinkedin className="w-6 h-6 text-[#0a66c2] shrink-0"/> 
                  <input 
                    type="url" 
                    placeholder="https://linkedin.com/in/username" 
                    value={profile_data.linkedin_url || ''}
                    onChange={(e) => dispatch(updateProfileData({linkedin_url: e.target.value}))}
                    className="bg-transparent border-none outline-none text-white w-full text-sm font-semibold"
                  />
                </div>
              </div>
              <div className="w-full flex items-center justify-between p-4 rounded-2xl bg-dark-bg border border-dark-border focus-within:border-accent-purple/50">
                <div className="flex items-center gap-3 w-full">
                  <FaBriefcase className="w-6 h-6 text-accent-purple shrink-0"/> 
                  <input 
                    type="url" 
                    placeholder="https://yourportfolio.com" 
                    value={profile_data.portfolio_url || ''}
                    onChange={(e) => dispatch(updateProfileData({portfolio_url: e.target.value}))}
                    className="bg-transparent border-none outline-none text-white w-full text-sm font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center p-4 sm:p-8 pt-12">
      <div className="fixed inset-0 pointer-events-none aurora-bg opacity-40"></div>

      {/* Progress Bar */}
      <div className="w-full max-w-4xl relative z-20 mb-6">
        <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
          <span>Profile Completion</span>
          <span className="text-primary-400">{Math.round((currentStep / TOTAL_STEPS) * 100)}%</span>
        </div>
        <div className="h-2 w-full bg-dark-card rounded-full overflow-hidden border border-dark-border">
          <motion.div 
            className="h-full bg-gradient-to-r from-primary-600 via-primary-500 to-accent-cyan"
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
      </div>

      <div className="w-full max-w-4xl relative z-10 glass-panel overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Close Button */}
        <div className="absolute top-4 right-4 z-20">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-full bg-dark-card border border-dark-border text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            title="Exit to Dashboard"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="md:w-1/3 bg-dark-card/80 border-r border-dark-border p-8 flex flex-col">
          <div className="flex items-center gap-2 mb-12">
            <Sparkles className="w-6 h-6 text-primary-500" />
            <span className="font-black text-white text-xl">ReverseHire AI</span>
          </div>
          
          <div className="space-y-6 flex-1">
            {[
              "Welcome", "Personal Info", "Education", "Preferences", 
              "Skills", "Projects", "Certifications", "Resume AI", "Connect"
            ].map((stepName, idx) => {
              const isActive = currentStep === idx + 1;
              const isPast = currentStep > idx + 1;
              return (
                <div key={idx} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isActive ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/40' : isPast ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-border text-gray-500'}`}>
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`font-semibold text-sm transition-colors ${isActive ? 'text-white' : isPast ? 'text-gray-300' : 'text-gray-500'}`}>
                    {stepName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex-1 p-8 sm:p-12 flex flex-col relative">
          <div className="flex-1">
            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>

          {!aiLoading && (
            <div className="pt-8 mt-8 border-t border-dark-border flex items-center justify-between">
              <button 
                onClick={handlePrev}
                disabled={currentStep === 1 || loading}
                className="px-6 py-3 rounded-xl font-semibold text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              
              <div className="flex items-center gap-3">
                {(currentStep === 6 || currentStep === 7 || currentStep === 9) && (
                  <button 
                    onClick={handleSkip}
                    disabled={loading}
                    className="px-4 py-3 rounded-xl font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    Skip for now
                  </button>
                )}
                
                {currentStep < TOTAL_STEPS ? (
                  <button 
                    onClick={handleNext}
                    disabled={loading || currentStep === 8}
                    className="btn-primary flex items-center gap-2"
                  >
                    {loading ? 'Saving...' : currentStep === 1 ? 'Start Building Profile' : 'Next Step'}
                    {!loading && <ChevronRight className="w-4 h-4" />}
                  </button>
                ) : (
                  <button 
                    onClick={handleComplete}
                    disabled={loading}
                    className="btn-primary flex items-center gap-2"
                  >
                    {loading ? 'Finalizing...' : 'Complete & View Profile'}
                    <Sparkles className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
