import React, { createContext, useContext, useState, useEffect } from 'react';

const ShortlistContext = createContext();

export const useShortlist = () => useContext(ShortlistContext);

export const ShortlistProvider = ({ children }) => {
  const [shortlist, setShortlist] = useState([]);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('candidate_shortlist');
    if (saved) {
      try {
        setShortlist(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse shortlist", e);
      }
    }
  }, []);

  // Save to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('candidate_shortlist', JSON.stringify(shortlist));
  }, [shortlist]);

  const addToShortlist = (candidate, options = {}) => {
    const { folder = 'Favorites', color = 'gray', tags = [], notes = '' } = options;
    
    setShortlist(prev => {
      // Check if candidate already exists, if so, update them
      const exists = prev.find(item => item.candidate.id === candidate.id);
      if (exists) {
        return prev.map(item => item.candidate.id === candidate.id ? { ...item, folder, color, tags, notes } : item);
      }
      // Add new candidate
      return [...prev, {
        candidate,
        folder,
        color,
        tags,
        notes,
        addedAt: new Date().toISOString()
      }];
    });
  };

  const removeFromShortlist = (candidateId) => {
    setShortlist(prev => prev.filter(item => item.candidate.id !== candidateId));
  };

  const updateCandidateDetails = (candidateId, updates) => {
    setShortlist(prev => prev.map(item => item.candidate.id === candidateId ? { ...item, ...updates } : item));
  };

  const isShortlisted = (candidateId) => {
    return !!shortlist.find(item => item.candidate.id === candidateId);
  };

  return (
    <ShortlistContext.Provider value={{
      shortlist,
      addToShortlist,
      removeFromShortlist,
      updateCandidateDetails,
      isShortlisted
    }}>
      {children}
    </ShortlistContext.Provider>
  );
};
