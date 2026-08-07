import React, { createContext, useContext, useState, useEffect } from 'react';

import { profileService } from '../services/api';

const ShortlistContext = createContext();

export const useShortlist = () => useContext(ShortlistContext);

export const ShortlistProvider = ({ children }) => {
  const [shortlist, setShortlist] = useState([]);

  // Load from backend on mount, fallback to local storage
  useEffect(() => {
    const fetchShortlists = async () => {
      if (!localStorage.getItem('access_token')) return;
      
      try {
        const res = await profileService.getShortlists();
        const data = res.data.results ? res.data.results : res.data;
        if (data && Array.isArray(data)) {
          const formatted = data.map(item => {
            let notesObj = { folder: 'Favorites', tags: [], notes: '', color: 'gray' };
            try {
              if (item.notes) {
                 const parsed = JSON.parse(item.notes);
                 notesObj = { ...notesObj, ...parsed };
              }
            } catch(e) {}
            
            return {
              id: item.id,
              candidate: item.candidate_details,
              folder: notesObj.folder || 'Favorites',
              color: notesObj.color || 'gray',
              tags: notesObj.tags || [],
              notes: notesObj.notes || '',
              addedAt: item.created_at
            };
          });
          setShortlist(formatted);
        }
      } catch (err) {
        console.error("Failed to fetch shortlists from backend", err);
        const saved = localStorage.getItem('candidate_shortlist');
        if (saved) {
          try {
            setShortlist(JSON.parse(saved));
          } catch (e) {
            console.error("Failed to parse shortlist", e);
          }
        }
      }
    };
    fetchShortlists();
  }, []);

  // Save to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('candidate_shortlist', JSON.stringify(shortlist));
  }, [shortlist]);

  const addToShortlist = async (candidate, options = {}) => {
    const { folder = 'Favorites', color = 'gray', tags = [], notes = '' } = options;
    
    // Check if candidate already exists
    const exists = shortlist.find(item => item.candidate.id === candidate.id);
    if (exists) {
      setShortlist(prev => prev.map(item => item.candidate.id === candidate.id ? { ...item, folder, color, tags, notes } : item));
      return;
    }

    try {
      const res = await profileService.addShortlist({
        candidate: candidate.id,
        notes: JSON.stringify({ folder, color, tags, notes })
      });
      
      const newItem = {
        id: res.data.id,
        candidate,
        folder,
        color,
        tags,
        notes,
        addedAt: new Date().toISOString()
      };
      
      setShortlist(prev => [...prev, newItem]);
    } catch (err) {
      console.error("Failed to add to shortlist on backend", err);
      // Fallback for local
      setShortlist(prev => [...prev, {
        candidate, folder, color, tags, notes, addedAt: new Date().toISOString()
      }]);
    }
  };

  const removeFromShortlist = async (candidateId) => {
    const itemToRemove = shortlist.find(item => item.candidate.id === candidateId);
    if (itemToRemove && itemToRemove.id) {
      try {
        await profileService.removeShortlist(itemToRemove.id);
      } catch (err) {
        console.error("Failed to remove shortlist from backend", err);
      }
    }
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
