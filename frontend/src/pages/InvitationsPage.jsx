import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJobOffers } from '../context/JobOfferContext';
import DashboardLayout from '../components/DashboardLayout';
import RecruiterLayout from '../components/RecruiterLayout';
import { Target, User, CheckCircle, XCircle, Briefcase } from 'lucide-react';
import api from '../services/api';
import { io } from 'socket.io-client';

export default function InvitationsPage() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('invitations');
  const navigate = useNavigate();

  const { offers, updateOfferStatus, revokeOffer } = useJobOffers();

  const isRecruiter = user?.role === 'recruiter';
  const Layout = isRecruiter ? RecruiterLayout : DashboardLayout;

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/invitations/');
      setInvitations(res.data.results || res.data || []);
    } catch (err) {
      console.error('Failed to fetch invitations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();

    const socket = io(import.meta.env.VITE_EXPRESS_URL || 'http://localhost:5001');
    socket.on('new-invitation', () => {
      fetchInvitations();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/invitations/${id}/`, { status });
      if (status === 'accepted') {
        navigate('/messages', { state: { roomId: id } });
      } else {
        setInvitations(prev => prev.filter(inv => inv.id !== id));
      }
    } catch (err) {
      console.error('Failed to update invitation status', err);
      alert('Failed to update status');
    }
  };

  const handleRevokeOffer = async (offerId) => {
    if (window.confirm("Are you sure you want to revoke this offer?")) {
      try {
        await revokeOffer(offerId);
        alert("Offer revoked successfully");
      } catch (e) {
        alert("Failed to revoke offer");
      }
    }
  };

  return (
    <Layout>
      <div className="bg-dark-card border border-dark-border rounded-xl p-6 min-h-[80vh]">
        
        {/* Header and Tabs */}
        <div className="mb-6 border-b border-dark-border">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-4">
            <Target className="w-6 h-6 text-primary-400" /> 
            {isRecruiter ? 'Invitations & Offers' : 'Interview Invitations'}
          </h1>
          {isRecruiter && (
            <div className="flex">
              <button
                onClick={() => setActiveTab('invitations')}
                className={`py-3 px-6 text-sm font-bold border-b-2 transition-colors ${activeTab === 'invitations' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-white'}`}
              >
                Sent Invitations
              </button>
              <button
                onClick={() => setActiveTab('offers')}
                className={`py-3 px-6 text-sm font-bold border-b-2 transition-colors ${activeTab === 'offers' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-white'}`}
              >
                Sent Job Offers
              </button>
            </div>
          )}
        </div>

        {activeTab === 'invitations' && (
          <div>
            <p className="text-gray-400 mb-6">
              {isRecruiter 
                ? 'Manage and track the status of interview invitations you have sent to candidates.' 
                : 'Review and respond to interview requests from top companies.'}
            </p>
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
              </div>
            ) : invitations.length === 0 ? (
              <div className="text-center py-20 bg-dark-bg rounded-xl border border-dark-border">
                <Target className="w-12 h-12 text-gray-500 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-gray-300">No Invitations Yet</h3>
                <p className="text-gray-500 mt-2">
                  {isRecruiter 
                    ? "You haven't sent any interview invitations yet. Head to AI Candidate Search to find top talent." 
                    : "You don't have any pending interview invitations. Keep improving your profile and Career Intelligence Score to stand out!"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {invitations.map(inv => {
                  const comp = inv.recruiter_details?.company_details || {};
                  const cand = inv.candidate_details || {};
                  
                  return (
                    <div key={inv.id} className="p-6 rounded-2xl bg-dark-bg border border-dark-border hover:border-primary-500/50 transition-colors flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-dark-card flex items-center justify-center font-bold text-primary-400 border border-dark-border overflow-hidden">
                              {isRecruiter ? (
                                cand.avatar_url ? <img src={cand.avatar_url} className="w-full h-full object-cover" alt="Candidate" /> : <User className="w-6 h-6" />
                              ) : (
                                comp.logo_url ? <img src={comp.logo_url} className="w-full h-full object-cover" alt="Company" /> : (comp.name ? comp.name[0] : 'C')
                              )}
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-white">
                                {isRecruiter ? `${cand.first_name || 'Candidate'} ${cand.last_name || ''}` : (comp.name || 'Company')}
                              </h3>
                              <p className="text-sm text-gray-400">
                                {isRecruiter ? (cand.title || 'Software Engineer') : `${comp.industry || 'Technology'} • ${comp.location || 'Remote'}`}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mb-4 p-4 rounded-lg bg-dark-card border border-dark-border">
                          <p className="text-sm text-gray-300 italic">"{inv.message || 'We are impressed with your profile and would like to interview you.'}"</p>
                        </div>
                      </div>

                      <div className="mt-auto">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-sm text-gray-400">Status:</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1
                            ${inv.status === 'accepted' || inv.status === 'Accepted' ? 'bg-green-500/20 text-green-500' : 
                              inv.status === 'declined' || inv.status === 'Declined' ? 'bg-red-500/20 text-red-500' : 
                              'bg-yellow-500/20 text-yellow-500'}`}>
                            {inv.status === 'accepted' || inv.status === 'Accepted' ? <CheckCircle className="w-3 h-3" /> : null}
                            {inv.status === 'declined' || inv.status === 'Declined' ? <XCircle className="w-3 h-3" /> : null}
                            {inv.status ? inv.status.charAt(0).toUpperCase() + inv.status.slice(1) : 'Pending'}
                          </span>
                        </div>

                        {!isRecruiter && (inv.status === 'sent' || inv.status === 'pending') && (
                          <div className="flex gap-3">
                            <button 
                              onClick={() => handleUpdateStatus(inv.id, 'accepted')} 
                              className="flex-1 btn-primary py-2 text-sm"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(inv.id, 'declined')} 
                              className="px-4 py-2 border border-dark-border rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                        
                        {isRecruiter && (inv.status === 'accepted' || inv.status === 'Accepted') && (
                          <button 
                            onClick={() => navigate('/messages', { state: { roomId: inv.id } })}
                            className="w-full btn-primary py-2 text-sm"
                          >
                            Message Candidate
                          </button>
                        )}
                        
                        {!isRecruiter && (inv.status === 'accepted' || inv.status === 'Accepted') && (
                          <button 
                            onClick={() => navigate('/messages', { state: { roomId: inv.id } })}
                            className="w-full btn-primary py-2 text-sm"
                          >
                            Message Recruiter
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'offers' && (
          <div>
            <p className="text-gray-400 mb-6">
              {isRecruiter 
                ? 'Manage and track the job offers you have sent to candidates.' 
                : 'Review and respond to official job offers from companies.'}
            </p>
            {offers.length === 0 ? (
              <div className="text-center py-20 bg-dark-bg rounded-xl border border-dark-border">
                <Briefcase className="w-12 h-12 text-gray-500 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-gray-300">No Job Offers Yet</h3>
                <p className="text-gray-500 mt-2">
                  {isRecruiter
                    ? "You haven't sent any job offers yet."
                    : "You don't have any job offers yet."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {offers.map(offer => {
                  const cand = offer.candidate_details || {};
                  const comp = offer.recruiter_details?.company_details || {};
                  const job = offer.job_details || {};

                  return (
                    <div key={offer.id} className="p-6 rounded-2xl bg-dark-bg border border-dark-border hover:border-primary-500/50 transition-colors flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-dark-card flex items-center justify-center font-bold text-primary-400 border border-dark-border overflow-hidden">
                              {isRecruiter ? (
                                cand.avatar_url ? <img src={cand.avatar_url} className="w-full h-full object-cover" alt="Candidate" /> : <User className="w-6 h-6" />
                              ) : (
                                comp.logo_url ? <img src={comp.logo_url} className="w-full h-full object-cover" alt="Company" /> : (comp.name ? comp.name[0] : 'C')
                              )}
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-white">
                                {isRecruiter ? `${cand.first_name || 'Candidate'} ${cand.last_name || ''}` : (job.title || 'Software Engineer')}
                              </h3>
                              <p className="text-sm text-gray-400">
                                {isRecruiter ? (job.title || 'Job Role') : (comp.name || 'Company')}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mb-4 p-4 rounded-lg bg-dark-card border border-dark-border">
                          <h4 className="text-sm font-semibold text-gray-300 mb-2">Offer Details</h4>
                          <p className="text-sm text-gray-400 whitespace-pre-wrap line-clamp-3" title={offer.offer_letter_text}>{offer.offer_letter_text || 'Job Offer'}</p>
                        </div>
                      </div>

                      <div className="mt-auto">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-sm text-gray-400">Status:</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1
                            ${offer.status === 'accepted' ? 'bg-green-500/20 text-green-500' : 
                              offer.status === 'declined' || offer.status === 'revoked' ? 'bg-red-500/20 text-red-500' : 
                              'bg-yellow-500/20 text-yellow-500'}`}>
                            {offer.status === 'accepted' ? <CheckCircle className="w-3 h-3" /> : null}
                            {offer.status === 'declined' || offer.status === 'revoked' ? <XCircle className="w-3 h-3" /> : null}
                            {offer.status ? offer.status.charAt(0).toUpperCase() + offer.status.slice(1) : 'Pending'}
                          </span>
                        </div>

                        {isRecruiter && (offer.status === 'sent' || offer.status === 'pending') && (
                          <button
                            onClick={() => handleRevokeOffer(offer.id)}
                            className="w-full px-4 py-2 border border-dark-border rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:border-red-500/50 transition-colors"
                          >
                            Revoke Offer
                          </button>
                        )}

                        {!isRecruiter && (offer.status === 'sent' || offer.status === 'pending') && (
                          <div className="flex gap-3">
                            <button
                              onClick={() => updateOfferStatus(offer.id, 'accepted')}
                              className="flex-1 btn-primary py-2 text-sm"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => updateOfferStatus(offer.id, 'declined')}
                              className="px-4 py-2 border border-dark-border rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </Layout>
  );
}
