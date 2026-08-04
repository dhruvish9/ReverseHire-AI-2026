import React, { useState } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import { useInterviews } from '../context/InterviewContext';
import { useAssessments } from '../context/AssessmentContext';
import { useJobOffers } from '../context/JobOfferContext';
import CandidateProfileModal from '../components/CandidateProfileModal';
import Modal from '../components/Modal';

export default function InterviewsDashboard() {
  const { interviews, cancelInterview, sendReminder, rescheduleInterview } = useInterviews();
  const { assessments, cancelAssessment, simulateCompletion } = useAssessments();
  const { offers, updateOfferStatus, revokeOffer } = useJobOffers();
  
  const [activeTab, setActiveTab] = useState('Interviews'); // 'Interviews' | 'Assessments' | 'Job Offers'
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  
  // Reschedule State
  const [rescheduleData, setRescheduleData] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const activeInterviews = interviews.filter(i => i.status !== 'Cancelled').sort((a, b) => new Date(a.date) - new Date(b.date));
  const cancelledInterviews = interviews.filter(i => i.status === 'Cancelled');

  const handleRescheduleSubmit = () => {
    if (!newDate || !newTime) return alert("Please select date and time");
    rescheduleInterview(rescheduleData.id, newDate, newTime);
    setRescheduleData(null);
  };

  const getStatusColor = (status) => {
    if (status === 'Cancelled' || status === 'Revoked' || status === 'Rejected') return 'bg-red-500/20 text-red-500';
    if (status === 'Rescheduled' || status === 'Pending' || status === 'Negotiating') return 'bg-yellow-500/20 text-yellow-500';
    if (status === 'Signed') return 'bg-primary-500/20 text-primary-400 border border-primary-500/50';
    return 'bg-green-500/20 text-green-500';
  };

  const activeAssessments = assessments.filter(a => a.status === 'Pending').sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  const completedAssessments = assessments.filter(a => a.status === 'Completed');

  const activeOffers = offers.filter(o => o.status === 'Pending' || o.status === 'Negotiating');
  const signedOffers = offers.filter(o => o.status === 'Signed');

  return (
    <RecruiterLayout>
      <div className="flex flex-col gap-6 h-[calc(100vh-8rem)]">
        
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Hiring Pipeline</h1>
            <p className="text-gray-400 text-sm">Manage scheduled interviews, requested assessments, and job offers.</p>
          </div>
          <div className="flex space-x-4">
            {activeTab === 'Interviews' && (
              <>
                <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Upcoming Interviews</p>
                  <p className="text-xl font-bold text-primary-400">{activeInterviews.length}</p>
                </div>
                <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Cancelled</p>
                  <p className="text-xl font-bold text-red-400">{cancelledInterviews.length}</p>
                </div>
              </>
            )}
            {activeTab === 'Assessments' && (
              <>
                <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Pending Tests</p>
                  <p className="text-xl font-bold text-yellow-400">{activeAssessments.length}</p>
                </div>
                <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Completed</p>
                  <p className="text-xl font-bold text-green-400">{completedAssessments.length}</p>
                </div>
              </>
            )}
            {activeTab === 'Job Offers' && (
              <>
                <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Active Offers</p>
                  <p className="text-xl font-bold text-primary-400">{activeOffers.length}</p>
                </div>
                <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Signed & Hired</p>
                  <p className="text-xl font-bold text-green-400">{signedOffers.length}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 border-b border-dark-border">
          <button 
            onClick={() => setActiveTab('Interviews')}
            className={`py-2 px-4 border-b-2 font-bold text-sm transition-colors ${activeTab === 'Interviews' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            Interviews
          </button>
          <button 
            onClick={() => setActiveTab('Assessments')}
            className={`py-2 px-4 border-b-2 font-bold text-sm transition-colors ${activeTab === 'Assessments' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            Assessments
          </button>
          <button 
            onClick={() => setActiveTab('Job Offers')}
            className={`py-2 px-4 border-b-2 font-bold text-sm transition-colors ${activeTab === 'Job Offers' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            Job Offers
          </button>
        </div>

        <div className="flex-1 bg-dark-card border border-dark-border rounded-xl flex flex-col overflow-hidden">
          <div className="overflow-x-auto h-full">
            {activeTab === 'Interviews' ? (
              <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-dark-bg border-b border-dark-border">
                <tr>
                  <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Candidate</th>
                  <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Round & Mode</th>
                  <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Date & Time</th>
                  <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Interviewer</th>
                  <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Status</th>
                  <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {interviews.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No interviews scheduled yet.
                    </td>
                  </tr>
                ) : (
                  [...activeInterviews, ...cancelledInterviews].map(inv => {
                    const c = inv.candidate;
                    return (
                      <tr key={inv.id} className="hover:bg-dark-hover transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center cursor-pointer group" onClick={() => setSelectedCandidate(c)}>
                            <div className="w-8 h-8 rounded-full bg-dark-bg flex items-center justify-center text-sm font-bold text-gray-300 border border-dark-border group-hover:border-primary-500 transition-colors">
                              {c.first_name[0]}
                            </div>
                            <div className="ml-3">
                              <p className="text-white font-medium group-hover:text-primary-400 transition-colors">{c.first_name} {c.last_name}</p>
                              <p className="text-xs text-gray-500">{c.title}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-gray-300">{inv.roundType} Round</p>
                          <p className="text-xs text-primary-500">{inv.platform || inv.meetingType}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-white font-medium">{inv.date}</p>
                          <p className="text-xs text-gray-500">{inv.time}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-gray-300">{inv.interviewer}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(inv.status)}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {inv.status !== 'Cancelled' ? (
                            <div className="flex items-center justify-end space-x-2">
                              <button 
                                onClick={() => sendReminder(inv.id)}
                                className="px-3 py-1.5 bg-dark-bg border border-dark-border text-gray-300 hover:text-white hover:border-gray-500 rounded text-xs font-medium transition-colors"
                              >
                                Reminder
                              </button>
                              <button 
                                onClick={() => {
                                  setRescheduleData(inv);
                                  setNewDate(inv.date);
                                  setNewTime(inv.time);
                                }}
                                className="px-3 py-1.5 bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 border border-primary-500/30 rounded text-xs font-medium transition-colors"
                              >
                                Reschedule
                              </button>
                              <button 
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to cancel this interview?")) {
                                    cancelInterview(inv.id);
                                  }
                                }}
                                className="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 rounded text-xs font-medium transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-600">No actions available</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            ) : activeTab === 'Assessments' ? (
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-dark-bg border-b border-dark-border sticky top-0">
                  <tr>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Candidate</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Test Type</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Deadline</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Score</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Status</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border">
                  {assessments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                        No assessments requested yet.
                      </td>
                    </tr>
                  ) : (
                    [...activeAssessments, ...completedAssessments, ...assessments.filter(a => a.status === 'Cancelled')].map(asm => {
                      const c = asm.candidate;
                      return (
                        <tr key={asm.id} className="hover:bg-dark-hover transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center cursor-pointer group" onClick={() => setSelectedCandidate(c)}>
                              <div className="w-8 h-8 rounded-full bg-dark-bg flex items-center justify-center text-sm font-bold text-gray-300 border border-dark-border group-hover:border-primary-500 transition-colors">
                                {c.first_name[0]}
                              </div>
                              <div className="ml-3">
                                <p className="text-white font-medium group-hover:text-primary-400 transition-colors">{c.first_name} {c.last_name}</p>
                                <p className="text-xs text-gray-500">{c.title}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-gray-300">{asm.testType}</p>
                            <p className="text-xs text-gray-500">{asm.difficulty} • {asm.duration}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-white font-medium">{asm.deadline}</p>
                          </td>
                          <td className="px-6 py-4">
                            {asm.score !== null ? (
                              <p className="text-lg font-bold text-green-400">{asm.score}/100</p>
                            ) : (
                              <p className="text-gray-500 italic">Pending</p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(asm.status)}`}>
                              {asm.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {asm.status === 'Pending' ? (
                              <div className="flex items-center justify-end space-x-2">
                                <button 
                                  onClick={() => simulateCompletion(asm.id)}
                                  className="px-3 py-1.5 bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 border border-primary-500/30 rounded text-xs font-medium transition-colors"
                                  title="Mock candidate completion"
                                >
                                  Simulate Completion
                                </button>
                                <button 
                                  onClick={() => {
                                    if (window.confirm("Cancel this assessment link?")) {
                                      cancelAssessment(asm.id);
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 rounded text-xs font-medium transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-600">No actions available</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-dark-bg border-b border-dark-border sticky top-0">
                  <tr>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Candidate</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Compensation</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Joining Date</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs">Status</th>
                    <th className="px-6 py-4 font-medium text-gray-400 uppercase tracking-wider text-xs text-right">Candidate Portal Simulator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border">
                  {offers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                        No job offers sent yet.
                      </td>
                    </tr>
                  ) : (
                    [...offers].sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt)).map(off => {
                      const c = off.candidate;
                      return (
                        <tr key={off.id} className="hover:bg-dark-hover transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center cursor-pointer group" onClick={() => setSelectedCandidate(c)}>
                              <div className="w-8 h-8 rounded-full bg-dark-bg flex items-center justify-center text-sm font-bold text-gray-300 border border-dark-border group-hover:border-primary-500 transition-colors">
                                {c.first_name[0]}
                              </div>
                              <div className="ml-3">
                                <p className="text-white font-medium group-hover:text-primary-400 transition-colors">{c.first_name} {c.last_name}</p>
                                <p className="text-xs text-gray-500">{c.title}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-gray-300 font-bold">{off.salary}</p>
                            <p className="text-xs text-gray-500">
                              {[
                                off.benefits.health && 'Health',
                                off.benefits.stock && 'Stock',
                                off.benefits.bonus && 'Bonus',
                                off.benefits.relocation && 'Reloc'
                              ].filter(Boolean).join(' • ')}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-white font-medium">{off.joiningDate}</p>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(off.status)}`}>
                              {off.status === 'Signed' ? 'Signed & Hired 🎉' : off.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {off.status === 'Signed' ? (
                              <span className="text-xs text-green-400 font-bold">Offer Finalized</span>
                            ) : off.status === 'Rejected' || off.status === 'Revoked' ? (
                              <span className="text-xs text-gray-600">No actions available</span>
                            ) : (
                              <div className="flex items-center justify-end space-x-2 border-l border-dark-border pl-4 ml-4">
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider mr-2">Mock:</span>
                                {off.status !== 'Accepted' && (
                                  <>
                                    <button 
                                      onClick={() => updateOfferStatus(off.id, 'Negotiating')}
                                      className="px-3 py-1.5 bg-dark-bg text-yellow-400 hover:bg-yellow-500/10 border border-yellow-500/30 rounded text-xs font-medium transition-colors"
                                      title="Simulate candidate counter-offer"
                                    >
                                      Negotiate
                                    </button>
                                    <button 
                                      onClick={() => updateOfferStatus(off.id, 'Accepted')}
                                      className="px-3 py-1.5 bg-dark-bg text-primary-400 hover:bg-primary-500/10 border border-primary-500/30 rounded text-xs font-medium transition-colors"
                                      title="Simulate candidate acceptance"
                                    >
                                      Accept
                                    </button>
                                    <button 
                                      onClick={() => updateOfferStatus(off.id, 'Rejected')}
                                      className="px-3 py-1.5 bg-dark-bg text-red-400 hover:bg-red-500/10 border border-red-500/30 rounded text-xs font-medium transition-colors"
                                      title="Simulate candidate rejection"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                                {off.status === 'Accepted' && (
                                  <button 
                                    onClick={() => updateOfferStatus(off.id, 'Signed')}
                                    className="px-4 py-1.5 bg-green-500 text-white hover:bg-green-600 rounded text-xs font-bold transition-colors shadow-[0_0_10px_rgba(34,197,94,0.4)]"
                                    title="Simulate digital signature"
                                  >
                                    Digitally Sign PDF
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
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

      {rescheduleData && (
        <Modal isOpen={true} onClose={() => setRescheduleData(null)} title="Reschedule Interview" maxWidth="max-w-md">
          <div className="space-y-4">
            <p className="text-sm text-gray-400">
              Rescheduling {rescheduleData.roundType} Round for <strong className="text-white">{rescheduleData.candidate.first_name} {rescheduleData.candidate.last_name}</strong>.
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">New Date</label>
              <input 
                type="date" 
                value={newDate} 
                onChange={e => setNewDate(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">New Time</label>
              <input 
                type="time" 
                value={newTime} 
                onChange={e => setNewTime(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
              />
            </div>
            <div className="pt-4 flex justify-end space-x-3">
              <button onClick={() => setRescheduleData(null)} className="px-4 py-2 text-gray-400 hover:text-white text-sm font-medium">Cancel</button>
              <button onClick={handleRescheduleSubmit} className="btn-primary py-2 px-6">Confirm Reschedule</button>
            </div>
          </div>
        </Modal>
      )}
    </RecruiterLayout>
  );
}
