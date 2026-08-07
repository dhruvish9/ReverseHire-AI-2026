import React, { useState, useEffect } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function CompanyProfilePage() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('details');
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State for form
  const [formData, setFormData] = useState({
    name: '', logo: null, cover_banner: '', description: '',
    industry: '', size: '11-50', founded_year: '',
    website: '', linkedin_page: '', headquarters: ''
  });

  // State for team
  const [team, setTeam] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('recruiter');

  useEffect(() => {
    if (profile?.company) {
      fetchCompanyData(profile.company);
      fetchTeamData();
    } else {
      setLoading(false);
    }
  }, [profile]);

  const fetchCompanyData = async (companyId) => {
    try {
      const res = await api.get(`/companies/${companyId}/`);
      setCompany(res.data);
      setFormData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamData = async () => {
    try {
      const invites = await api.get(`/team-invitations/`);
      setInvitations(invites.data.results || invites.data || []);
      const teamRes = await api.get(`/recruiters/`);
      const teamList = teamRes.data.results || teamRes.data || [];
      setTeam(teamList.filter(r => r.company === profile.company));
    } catch (err) {
      console.error(err);
    }
  };

  const formatUrl = (url) => {
    if (!url) return url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'logo' && formData[key] instanceof File) {
          dataToSave.append('logo', formData[key]);
        } else if (key === 'logo' && typeof formData[key] === 'string') {
          // If it's a URL, don't re-upload it as string unless the backend accepts URL strings for ImageFields.
          // Since it's an ImageField, we should omit it if it hasn't changed.
        } else if (key === 'founded_year' && formData[key] === "") {
          // omit
        } else if (['cover_banner', 'website', 'linkedin_page'].includes(key)) {
          if (formData[key] !== "" && formData[key] != null) {
            dataToSave.append(key, formatUrl(formData[key]));
          }
        } else if (formData[key] != null) {
          dataToSave.append(key, formData[key]);
        }
      });
      
      const res = await api.patch(`/companies/${company.id}/`, dataToSave, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setCompany(res.data);
      // Optional: Refresh global auth profile to update sidebar logo immediately
      window.dispatchEvent(new Event('auth-refresh'));
      alert('Company details updated successfully!');
    } catch (err) {
      alert('Error updating company details.');
      console.error(err.response?.data || err);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/team-invitations/`, { email: inviteEmail, role: inviteRole });
      alert(`Invitation sent to ${inviteEmail}!`);
      setInviteEmail('');
      fetchTeamData();
    } catch (err) {
      alert('Error sending invitation.');
    }
  };

  if (loading) return (
    <RecruiterLayout>
      <div className="flex justify-center items-center h-full"><div className="animate-spin border-4 border-primary-500 rounded-full w-12 h-12 border-t-transparent"></div></div>
    </RecruiterLayout>
  );

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'logo' && formData[key] instanceof File) {
          dataToSave.append('logo', formData[key]);
        } else if (key === 'logo' && typeof formData[key] === 'string') {
          // Ignore string URL for logo
        } else if (key === 'founded_year' && formData[key] === "") {
          // omit
        } else if (['cover_banner', 'website', 'linkedin_page'].includes(key)) {
          if (formData[key] !== "" && formData[key] != null) {
            dataToSave.append(key, formatUrl(formData[key]));
          }
        } else if (formData[key] != null) {
          dataToSave.append(key, formData[key]);
        }
      });
      
      const res = await api.post('/companies/', dataToSave, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setCompany(res.data);
      window.location.href = '/recruiter-dashboard';
    } catch (err) {
      alert('Error creating company. Check the console for details.');
      console.error(err.response?.data || err);
    }
  };

  if (!company) return (
    <RecruiterLayout>
      <div className="max-w-2xl mx-auto p-8 bg-dark-card rounded-xl border border-primary-500/30 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
        <h2 className="text-2xl font-bold text-white mb-2">Build Your Company Profile</h2>
        <p className="text-gray-400 mb-6">You need to set up your company profile before accessing the recruiter dashboard and inviting candidates.</p>
        
        <form onSubmit={handleCreateCompany} className="space-y-6">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-24 h-24 shrink-0 bg-dark-bg border border-dark-border rounded-xl flex items-center justify-center overflow-hidden">
              {formData.logo instanceof File ? (
                <img src={URL.createObjectURL(formData.logo)} alt="Logo preview" className="w-full h-full object-cover" />
              ) : formData.logo ? (
                <img src={formData.logo} alt="Logo preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-500 text-sm">No Logo</span>
              )}
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-1">Company Logo</label>
              <input type="file" accept="image/*" onChange={e => setFormData({...formData, logo: e.target.files[0]})} className="input-field w-full p-2" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Company Name *</label>
              <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Headquarters (Location)</label>
              <input type="text" value={formData.headquarters} onChange={e => setFormData({...formData, headquarters: e.target.value})} className="input-field w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Company Size</label>
              <select value={formData.size} onChange={e => setFormData({...formData, size: e.target.value})} className="input-field w-full">
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="501+">501+ employees</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Industry</label>
              <input type="text" value={formData.industry} onChange={e => setFormData({...formData, industry: e.target.value})} className="input-field w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Website URL</label>
              <input type="url" value={formData.website || ''} onChange={e => setFormData({...formData, website: e.target.value})} className="input-field w-full" placeholder="https://example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">LinkedIn URL</label>
              <input type="url" value={formData.linkedin_page || ''} onChange={e => setFormData({...formData, linkedin_page: e.target.value})} className="input-field w-full" placeholder="https://linkedin.com/company/..." />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows="4" className="input-field w-full" placeholder="Tell candidates about your company..."></textarea>
          </div>
          <button type="submit" className="w-full btn-primary py-3">Create Company Profile</button>
        </form>
      </div>
    </RecruiterLayout>
  );

  return (
    <RecruiterLayout>
      <div className="mb-8 bg-dark-card border border-dark-border rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 shadow-sm">
        <div className="w-24 h-24 shrink-0 rounded-xl border border-dark-border bg-dark-bg flex items-center justify-center overflow-hidden shadow-lg">
          {company.logo ? (
            <img src={company.logo.startsWith('http') ? company.logo : `http://localhost:8000${company.logo}`} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            <span className="text-4xl font-bold text-gray-400">{company.name.charAt(0)}</span>
          )}
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
            {company.name}
            {company.is_verified && (
              <svg className="w-6 h-6 text-primary-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            )}
          </h1>
          <p className="text-gray-400 mt-1.5">{company.industry} • {company.headquarters}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-dark-border mb-6">
        <nav className="flex space-x-8">
          <button onClick={() => setActiveTab('details')} className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'details' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-gray-300'}`}>Company Details</button>
          <button onClick={() => setActiveTab('team')} className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'team' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-gray-300'}`}>Team Management</button>
          <button onClick={() => setActiveTab('verification')} className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'verification' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-gray-300'}`}>Verification</button>
        </nav>
      </div>

      {/* Content */}
      <div className="bg-dark-card border border-dark-border rounded-xl p-6">
        {activeTab === 'details' && (
          <form onSubmit={handleSaveDetails} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Company Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field w-full" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Industry</label>
                <input type="text" value={formData.industry} onChange={e => setFormData({...formData, industry: e.target.value})} className="input-field w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Logo</label>
                <div className="flex items-center gap-3">
                  <input type="file" accept="image/*" onChange={e => setFormData({...formData, logo: e.target.files[0]})} className="input-field w-full p-1" />
                  {(formData.logo instanceof File || (typeof formData.logo === 'string' && formData.logo)) && (
                    <div className="w-10 h-10 shrink-0 bg-dark-bg border border-dark-border rounded flex items-center justify-center overflow-hidden">
                      <img src={formData.logo instanceof File ? URL.createObjectURL(formData.logo) : (formData.logo.startsWith('http') ? formData.logo : `http://localhost:8000${formData.logo}`)} alt="Logo preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Company Size</label>
                <select value={formData.size} onChange={e => setFormData({...formData, size: e.target.value})} className="input-field w-full">
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="500+">500+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Founded Year</label>
                <input type="number" value={formData.founded_year || ''} onChange={e => setFormData({...formData, founded_year: e.target.value})} className="input-field w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Website URL</label>
                <input type="url" value={formData.website || ''} onChange={e => setFormData({...formData, website: e.target.value})} className="input-field w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Headquarters</label>
                <input type="text" value={formData.headquarters || ''} onChange={e => setFormData({...formData, headquarters: e.target.value})} className="input-field w-full" placeholder="e.g. San Francisco, CA" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Company Description</label>
                <textarea rows="4" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="input-field w-full"></textarea>
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary py-2 px-6">Save Changes</button>
            </div>
          </form>
        )}

        {activeTab === 'team' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Invite New Member</h3>
              <form onSubmit={handleInvite} className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
                  <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} required className="input-field w-full" placeholder="colleague@company.com" />
                </div>
                <div className="w-48">
                  <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
                  <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="input-field w-full">
                    <option value="recruiter">Recruiter</option>
                    <option value="hiring_manager">Hiring Manager</option>
                    <option value="hr_manager">HR Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary py-2.5 px-6 whitespace-nowrap">Send Invite</button>
              </form>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white mb-4">Pending Invitations</h3>
              {invitations.length === 0 ? (
                <p className="text-gray-500 text-sm">No pending invitations.</p>
              ) : (
                <div className="bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-dark-border">
                    <thead className="bg-dark-hover">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Sent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                      {invitations.map(inv => (
                        <tr key={inv.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{inv.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 capitalize">{inv.role.replace('_', ' ')}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-yellow-900/30 text-yellow-500 border border-yellow-800/50">
                              {inv.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                            {new Date(inv.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Current Team Members</h3>
              {team.length === 0 ? (
                <p className="text-gray-500 text-sm mb-4">No team members found.</p>
              ) : (
                <div className="bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-dark-border">
                    <thead className="bg-dark-hover">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name / Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Position</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                      {team.map(member => (
                        <tr key={member.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary-900/30 border border-primary-500/20 flex items-center justify-center text-primary-400 font-bold">
                                {member.user_email ? member.user_email.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-white">{member.user_name || 'Team Member'}</div>
                                <div className="text-sm text-gray-400">{member.user_email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{member.position || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-900/30 text-emerald-400 border border-emerald-800/50 capitalize">
                              {(member.company_role || 'member').replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'verification' && (
          <div className="space-y-6 max-w-2xl">
            <div className="bg-dark-bg border border-dark-border rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${company.email_verified ? 'bg-green-900/30 text-green-500' : 'bg-dark-hover text-gray-500'}`}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Email Verification</h4>
                    <p className="text-sm text-gray-400">Verify company domain email.</p>
                  </div>
                </div>
                <span className={`text-sm font-medium ${company.email_verified ? 'text-green-500' : 'text-gray-500'}`}>
                  {company.email_verified ? 'Verified' : 'Pending'}
                </span>
              </div>
            </div>

            <div className="bg-dark-bg border border-dark-border rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${company.website_verified ? 'bg-green-900/30 text-green-500' : 'bg-dark-hover text-gray-500'}`}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Website Verification</h4>
                    <p className="text-sm text-gray-400">Add a DNS record to verify ownership.</p>
                  </div>
                </div>
                <span className={`text-sm font-medium ${company.website_verified ? 'text-green-500' : 'text-gray-500'}`}>
                  {company.website_verified ? 'Verified' : 'Unverified'}
                </span>
              </div>
            </div>

            <div className="bg-dark-bg border border-dark-border rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${company.gst_verified ? 'bg-green-900/30 text-green-500' : 'bg-dark-hover text-gray-500'}`}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Business / GST Verification</h4>
                    <p className="text-sm text-gray-400">Optional: Provides the 'Verified' badge.</p>
                  </div>
                </div>
                <span className={`text-sm font-medium ${company.gst_verified ? 'text-green-500' : 'text-gray-500'}`}>
                  {company.gst_verified ? 'Verified' : 'Pending'}
                </span>
              </div>
            </div>
            
            {!company.is_verified && (
              <div className="bg-yellow-900/20 border border-yellow-800/50 rounded-xl p-4 flex items-start">
                <svg className="w-5 h-5 text-yellow-500 mr-3 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                <div>
                  <p className="text-sm text-yellow-200">Complete verification to unlock premium recruiting features and display the <span className="font-bold text-primary-400">Verified Badge</span> on your job postings.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </RecruiterLayout>
  );
}
