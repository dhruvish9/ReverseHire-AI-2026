import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import RecruiterLayout from '../components/RecruiterLayout';
import { Target, User, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';
import { io } from 'socket.io-client';

export default function InvitationsPage() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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

    const socket = io(import.meta.env.VITE_EXPRESS_URL || 'http://localhost:5000');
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

  return (
    <Layout>
      <div className="bg-dark-card border border-dark-border rounded-xl p-6 min-h-[80vh]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Target className="w-6 h-6 text-primary-400" /> 
              {isRecruiter ? 'Sent Invitations' : 'Interview Invitations'}
            </h1>
            <p className="text-gray-400 mt-1">
              {isRecruiter 
                ? 'Manage and track the status of interview invitations you have sent to candidates.' 
                : 'Review and respond to interview requests from top companies.'}
            </p>
          </div>
        </div>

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
    </Layout>
  );
}
