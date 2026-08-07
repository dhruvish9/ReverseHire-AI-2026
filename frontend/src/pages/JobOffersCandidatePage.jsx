import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJobOffers } from '../context/JobOfferContext';
import DashboardLayout from '../components/DashboardLayout';
import { Briefcase, CheckCircle, XCircle, FileText, Download, Eye } from 'lucide-react';
import ViewOfferLetterModal from '../components/ViewOfferLetterModal';

export default function JobOffersCandidatePage() {
  const { user } = useAuth();
  const { offers, updateOfferStatus, refreshOffers } = useJobOffers();
  const [loading, setLoading] = useState(true);
  const [selectedOfferPdf, setSelectedOfferPdf] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (refreshOffers) await refreshOffers();
      setLoading(false);
    };
    loadData();
  }, []);

  const handleUpdateStatus = async (offerId, status) => {
    try {
      await updateOfferStatus(offerId, status);
      if (status === 'accepted') {
        alert("Offer accepted! The recruiter will be notified.");
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="bg-dark-card border border-dark-border rounded-xl p-6 min-h-[80vh]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-primary-400" /> 
              My Job Offers
            </h1>
            <p className="text-gray-400 mt-1">
              Review and respond to official job offers from companies.
            </p>
          </div>
        </div>

        {offers.length === 0 ? (
          <div className="text-center py-20 bg-dark-bg rounded-xl border border-dark-border">
            <Briefcase className="w-12 h-12 text-gray-500 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-gray-300">No Job Offers Yet</h3>
            <p className="text-gray-500 mt-2">
              Keep improving your profile and applying to jobs to receive offers!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {offers.map(offer => {
              const comp = offer.recruiter_details?.company_details || {};
              const rec = offer.recruiter_details?.user || {};
              const job = offer.job_details || {};

              return (
                <div key={offer.id} className="p-6 rounded-2xl bg-dark-bg border border-dark-border hover:border-primary-500/50 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-dark-card flex items-center justify-center font-bold text-primary-400 border border-dark-border overflow-hidden">
                          {comp.logo ? (
                            <img src={comp.logo} alt="Company Logo" className="w-full h-full object-cover" />
                          ) : (
                            comp.name?.charAt(0) || 'C'
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">{job.title || 'Software Engineer'}</h3>
                          <p className="text-gray-400 text-sm">{comp.name || 'Tech Company'} &bull; {comp.headquarters || 'Remote'}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        offer.status === 'accepted' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                        offer.status === 'declined' || offer.status === 'revoked' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}>
                        {offer.status.charAt(0).toUpperCase() + offer.status.slice(1)}
                      </span>
                    </div>

                    <div className="bg-dark-card border border-dark-border rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between mt-4 mb-2">
                        <h4 className="text-sm font-semibold text-gray-300">Offer Details</h4>
                        <button
                          onClick={() => setSelectedOfferPdf(offer)}
                          className="flex items-center text-primary-400 hover:text-primary-300 text-xs font-bold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> View PDF
                        </button>
                      </div>
                      <p className="text-sm text-gray-400 whitespace-pre-wrap">{offer.offer_letter_text}</p>
                      <div className="mt-4 pt-4 border-t border-dark-border grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Recruiter</p>
                          <p className="text-sm font-semibold text-white">{rec.first_name} {rec.last_name}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {(offer.status === 'sent' || offer.status === 'pending') && (
                    <div className="flex gap-3 mt-4 pt-4 border-t border-dark-border">
                      <button
                        onClick={() => handleUpdateStatus(offer.id, 'accepted')}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-bold text-sm transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" /> Accept Offer
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(offer.id, 'declined')}
                        className="flex-1 flex items-center justify-center gap-2 bg-dark-card border border-dark-border hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 text-gray-400 py-2 rounded-lg font-bold text-sm transition-colors"
                      >
                        <XCircle className="w-4 h-4" /> Decline
                      </button>
                    </div>
                  )}

                  {offer.status === 'accepted' && (
                    <div className="mt-4 pt-4 border-t border-dark-border text-center">
                      <p className="text-green-400 text-sm font-medium flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" /> You accepted this offer!
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedOfferPdf && (
        <ViewOfferLetterModal offer={selectedOfferPdf} onClose={() => setSelectedOfferPdf(null)} />
      )}
    </DashboardLayout>
  );
}
