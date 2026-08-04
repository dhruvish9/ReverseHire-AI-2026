import React, { createContext, useContext, useState, useEffect } from 'react';

const JobOfferContext = createContext();

export const useJobOffers = () => useContext(JobOfferContext);

export const JobOfferProvider = ({ children }) => {
  const [offers, setOffers] = useState([]);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('sent_job_offers');
    if (saved) {
      try {
        setOffers(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse offers", e);
      }
    }
  }, []);

  // Save to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('sent_job_offers', JSON.stringify(offers));
  }, [offers]);

  const sendOffer = (offerDetails) => {
    const newOffer = {
      ...offerDetails,
      id: Date.now().toString(),
      status: 'Pending',
      sentAt: new Date().toISOString()
    };
    setOffers(prev => [...prev, newOffer]);
    return newOffer;
  };

  const updateOfferStatus = (offerId, newStatus) => {
    setOffers(prev => prev.map(item => {
      if (item.id === offerId) {
        return { 
          ...item, 
          status: newStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return item;
    }));
  };

  const revokeOffer = (offerId) => {
    setOffers(prev => prev.map(item => {
      if (item.id === offerId) {
        return { ...item, status: 'Revoked' };
      }
      return item;
    }));
  };

  return (
    <JobOfferContext.Provider value={{
      offers,
      sendOffer,
      updateOfferStatus,
      revokeOffer
    }}>
      {children}
    </JobOfferContext.Provider>
  );
};
