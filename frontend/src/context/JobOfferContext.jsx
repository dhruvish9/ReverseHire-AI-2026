import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const JobOfferContext = createContext();

export const useJobOffers = () => useContext(JobOfferContext);

export const JobOfferProvider = ({ children }) => {
  const [offers, setOffers] = useState([]);
  const { user } = useAuth();

  const fetchOffers = async () => {
    if (!user) return;
    try {
      const res = await api.get('/offers/');
      setOffers(res.data.results || res.data || []);
    } catch (e) {
      console.error("Failed to fetch offers from API", e);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, [user]);

  const sendOffer = async (offerDetails) => {
    try {
      // API expects: candidate (ID), job_posting (ID), offer_letter_text
      const payload = {
        candidate: offerDetails.candidate.id,
        offer_letter_text: `Salary Offered: ${offerDetails.salary}\nJoining Date: ${offerDetails.joiningDate}\nBenefits: ${JSON.stringify(offerDetails.benefits)}\nPolicy: ${offerDetails.policyLink}`,
      };
      
      const res = await api.post('/offers/', payload);
      setOffers(prev => [res.data, ...prev]);
      return res.data;
    } catch (e) {
      console.error("Failed to send offer", e);
      throw e;
    }
  };

  const updateOfferStatus = async (offerId, newStatus) => {
    try {
      const res = await api.patch(`/offers/${offerId}/`, { status: newStatus });
      setOffers(prev => prev.map(item => item.id === offerId ? res.data : item));
    } catch (e) {
      console.error("Failed to update offer status", e);
      throw e;
    }
  };

  const revokeOffer = async (offerId) => {
    await updateOfferStatus(offerId, 'revoked');
  };

  return (
    <JobOfferContext.Provider value={{
      offers,
      sendOffer,
      updateOfferStatus,
      revokeOffer,
      refreshOffers: fetchOffers
    }}>
      {children}
    </JobOfferContext.Provider>
  );
};
