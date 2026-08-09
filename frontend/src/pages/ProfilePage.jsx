import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { candidateService } from '../services/api';
import { User, Mail, MapPin, Briefcase, Save, X, ChevronDown, Camera } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

const AVAILABLE_SKILLS = [
  'ASP.NET', 'AWS', 'Angular', 'Azure', 'Bash', 'Bootstrap', 'C#', 'C++', 'CI/CD', 'CSS',
  'Computer Vision', 'Data Analysis', 'Data Engineering', 'Data Science', 'Deep Learning', 
  'Django', 'Docker', 'Elasticsearch', 'Express', 'Flask', 'Git', 'Go', 'Google Cloud', 
  'GraphQL', 'HTML', 'HuggingFace', 'Java', 'JavaScript', 'Kotlin', 'Kubernetes', 
  'LangChain', 'Linux', 'Machine Learning', 'Microservices', 'MongoDB', 'MySQL', 'NLP', 
  'Node.js', 'OpenAI', 'PHP', 'PostgreSQL', 'PyTorch', 'Python', 'REST APIs', 'React', 
  'Redis', 'Ruby', 'Rust', 'SQL', 'Scikit-Learn', 'Spring Boot', 'Swift', 'TensorFlow', 
  'Terraform', 'TypeScript', 'Vue.js'
];

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        title: profile.title || '',
        city: profile.city || '',
        country: profile.country || '',
        bio: profile.bio || '',
        github_url: profile.github_url || '',
        linkedin_url: profile.linkedin_url || '',
        salary_expectation: profile.salary_expectation || '',
        skills: profile.skills || [],
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleSkill = (skill) => {
    const currentSkills = formData.skills || [];
    let newSkills;
    if (currentSkills.includes(skill)) {
      newSkills = currentSkills.filter(s => s !== skill);
    } else {
      newSkills = [...currentSkills, skill];
    }
    setFormData({ ...formData, skills: newSkills });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileImage(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (profileImage) {
        // First upload the image if it exists
        await candidateService.uploadProfilePicture(profileImage);
      }
      await candidateService.updateProfile(formData);
      await refreshProfile();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  const profileImageUrl = profileImagePreview 
    ? profileImagePreview 
    : profile.profile_picture 
      ? `http://localhost:8000${profile.profile_picture}` 
      : profile.avatar_url;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
        <div className="glass-panel p-8">
          <div className="flex justify-between items-center mb-8 border-b border-dark-border pb-6">
            <div className="flex items-center gap-6">
              <div 
                className="relative w-24 h-24 rounded-full bg-dark-card border-2 border-primary-500/50 flex items-center justify-center overflow-hidden cursor-pointer group shadow-lg"
                onClick={() => fileInputRef.current?.click()}
              >
                {profileImageUrl ? (
                  <img src={profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-400 group-hover:text-primary-400 transition-colors" />
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                accept="image/*" 
                className="hidden" 
              />
              <div>
                <h1 className="text-3xl font-bold text-white">Your Profile</h1>
                <p className="text-gray-400 text-sm mt-1">Update your personal information and preferences.</p>
              </div>
            </div>
            {success && <span className="text-emerald-400 font-medium bg-emerald-500/10 px-4 py-2 rounded-lg border border-emerald-500/20">Saved Successfully!</span>}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" name="first_name" value={formData.first_name || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">Last Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" name="last_name" value={formData.last_name || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">Professional Title</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" name="title" value={formData.title || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" name="city" value={formData.city || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">Country</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" name="country" value={formData.country || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">Salary Expectation</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 text-lg font-bold">$</span>
                  <input type="text" name="salary_expectation" value={formData.salary_expectation || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-gray-400 font-medium">Bio</label>
              <textarea name="bio" value={formData.bio || ''} onChange={handleChange} className="input-field min-h-[100px] resize-y"></textarea>
            </div>

            <div className="space-y-2 relative" ref={dropdownRef}>
              <label className="text-sm text-gray-400 font-medium">Skills & Languages</label>
              
              <div 
                className="input-field min-h-[46px] flex flex-wrap gap-2 items-center cursor-pointer relative pr-10"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                {formData.skills?.length > 0 ? (
                  formData.skills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-primary-500/20 text-primary-400 border border-primary-500/20 rounded-md text-xs font-bold flex items-center gap-1.5 shadow-sm" onClick={(e) => { e.stopPropagation(); toggleSkill(skill); }}>
                      {skill} 
                      <X className="w-3 h-3 hover:text-white transition-colors" />
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 text-sm">Select skills...</span>
                )}
                
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {isDropdownOpen && (
                <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-dark-card border border-dark-border rounded-xl shadow-2xl max-h-64 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {AVAILABLE_SKILLS.map(skill => {
                    const isSelected = formData.skills?.includes(skill);
                    return (
                      <div 
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-2 rounded-lg cursor-pointer text-sm font-semibold transition-colors flex items-center justify-between ${
                          isSelected 
                            ? 'bg-primary-500/20 text-primary-400 border border-primary-500/20' 
                            : 'text-gray-300 hover:bg-white/10 border border-transparent'
                        }`}
                      >
                        {skill}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">GitHub URL</label>
                <div className="relative">
                  <FaGithub className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="url" name="github_url" value={formData.github_url || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">LinkedIn URL</label>
                <div className="relative">
                  <FaLinkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="url" name="linkedin_url" value={formData.linkedin_url || ''} onChange={handleChange} className="input-field pl-10" />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button type="submit" disabled={loading} className="btn-primary py-3 px-8 flex items-center gap-2">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                Save Profile
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
