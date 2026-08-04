import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';
import { Plus, Search, MapPin, Briefcase, Clock, Users, MoreVertical, Edit, Trash, AlertCircle } from 'lucide-react';

export default function JobPostingsPage() {
  const { profile } = useAuth();
  const hasCompany = !!(profile && profile.company);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs/');
      setJobs(Array.isArray(res.data) ? res.data : (res.data?.results || []));
    } catch (err) {
      console.error('Error fetching jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await api.delete(`/jobs/${id}/`);
        setJobs(jobs.filter(j => j.id !== id));
      } catch (err) {
        console.error('Error deleting job', err);
      }
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      open: 'bg-green-500/20 text-green-400 border-green-500/30',
      draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
      closed: 'bg-red-500/20 text-red-400 border-red-500/30',
      archived: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    };
    return `px-3 py-1 rounded-full text-xs font-medium border ${badges[status] || badges.draft}`;
  };

  const safeJobs = Array.isArray(jobs) ? jobs : [];
  const filteredJobs = activeTab === 'all' ? safeJobs : safeJobs.filter(j => j.status === activeTab);

  return (
    <RecruiterLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Job Postings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your open roles and drafts</p>
        </div>
        {hasCompany && (
          <Link 
            to="/recruiter/jobs/new"
            className="bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center shadow-lg shadow-primary-500/20"
          >
            <Plus size={18} className="mr-2" />
            Create New Job
          </Link>
        )}
      </div>

      {!hasCompany ? (
        <div className="bg-dark-card border border-dark-border rounded-xl overflow-hidden p-12 text-center">
          <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl font-bold text-white mb-2">Company Profile Required</h2>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            You must set up your company profile before you can start posting jobs and hiring candidates.
          </p>
          <Link 
            to="/recruiter/company"
            className="inline-flex bg-primary-600 hover:bg-primary-500 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg shadow-primary-500/20"
          >
            Create Company Profile
          </Link>
        </div>
      ) : (
        <div className="bg-dark-card border border-dark-border rounded-xl overflow-hidden">
          {/* Toolbar */}
        <div className="p-4 border-b border-dark-border flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex space-x-1 bg-dark-bg p-1 rounded-lg">
            {['all', 'open', 'draft', 'closed', 'archived'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                  activeTab === tab 
                    ? 'bg-dark-card text-white shadow-sm' 
                    : 'text-gray-400 hover:text-white hover:bg-dark-hover'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search jobs..." 
              className="w-full bg-dark-bg border border-dark-border rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        {/* Job List */}
        {loading ? (
          <div className="p-12 text-center text-gray-400">Loading jobs...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No jobs found</h3>
            <p className="text-gray-400 mb-6">You haven't created any job postings yet.</p>
            <Link 
              to="/recruiter/jobs/new"
              className="text-primary-400 hover:text-primary-300 font-medium"
            >
              Create your first job &rarr;
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-dark-border">
            {filteredJobs.map(job => (
              <div key={job.id} className="p-6 hover:bg-dark-hover/50 transition-colors group">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Link to={`/recruiter/jobs/${job.id}/edit`} className="text-lg font-semibold text-white hover:text-primary-400 transition-colors">
                        {job.title}
                      </Link>
                      <span className={getStatusBadge(job.status)}>
                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-y-2 gap-x-6 text-sm text-gray-400">
                      <div className="flex items-center">
                        <MapPin size={14} className="mr-1.5" />
                        {job.workplace_type === 'remote' ? 'Remote' : job.location || 'Not specified'}
                      </div>
                      <div className="flex items-center">
                        <Briefcase size={14} className="mr-1.5" />
                        {job.experience_level === 'entry' ? 'Entry Level' : 
                         job.experience_level === 'mid' ? 'Mid-Level' :
                         job.experience_level === 'senior' ? 'Senior' : 'Lead'}
                      </div>
                      <div className="flex items-center">
                        <Users size={14} className="mr-1.5" />
                        {job.applications_count} Applicants
                      </div>
                      <div className="flex items-center">
                        <Clock size={14} className="mr-1.5" />
                        Updated {new Date(job.updated_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => navigate(`/recruiter/jobs/${job.id}/edit`)}
                      className="p-2 text-gray-400 hover:text-primary-400 bg-dark-bg rounded-lg transition-colors"
                      title="Edit Job"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => deleteJob(job.id)}
                      className="p-2 text-gray-400 hover:text-red-400 bg-dark-bg rounded-lg transition-colors"
                      title="Delete Job"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      )}
    </RecruiterLayout>
  );
}
