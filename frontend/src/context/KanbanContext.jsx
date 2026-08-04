import React, { createContext, useContext, useState, useEffect } from 'react';

const KanbanContext = createContext();

export const useKanban = () => useContext(KanbanContext);

const DEFAULT_STAGES = [
  'Applied',
  'AI Screened',
  'Shortlisted',
  'Assessment',
  'Interview',
  'HR',
  'Offer',
  'Hired'
];

// Initial mock data to populate the board
const INITIAL_DATA = {
  'Applied': [
    { id: 'c1', name: 'James Wilson', role: 'Frontend Developer', match: 78, avatar: 'J' },
    { id: 'c2', name: 'Emma Davis', role: 'UX Designer', match: 82, avatar: 'E' }
  ],
  'AI Screened': [
    { id: 'c3', name: 'Liam Brown', role: 'Backend Engineer', match: 88, avatar: 'L' }
  ],
  'Shortlisted': [
    { id: 'c4', name: 'Sophia Smith', role: 'Data Scientist', match: 94, avatar: 'S' },
    { id: 'c5', name: 'Oliver Johnson', role: 'Product Manager', match: 91, avatar: 'O' }
  ],
  'Assessment': [
    { id: 'c6', name: 'Isabella Lee', role: 'React Developer', match: 89, avatar: 'I' }
  ],
  'Interview': [
    { id: 'c7', name: 'William Taylor', role: 'DevOps Engineer', match: 95, avatar: 'W' }
  ],
  'HR': [],
  'Offer': [
    { id: 'c8', name: 'Mia Martinez', role: 'Senior Python Dev', match: 98, avatar: 'M' }
  ],
  'Hired': []
};

export const KanbanProvider = ({ children }) => {
  const [boardData, setBoardData] = useState(() => {
    const saved = localStorage.getItem('kanban_board');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_DATA;
      }
    }
    return INITIAL_DATA;
  });

  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('kanban_activities');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return {}; }
    }
    return {};
  });

  useEffect(() => {
    // Fetch real data from backend
    import('../services/api').then(({ default: api }) => {
      api.get('/shortlists/')
        .then(res => {
          if (res.data && res.data.length > 0) {
            const newBoard = { ...INITIAL_DATA };
            // Clear initial dummy data
            Object.keys(newBoard).forEach(k => newBoard[k] = []);
            
            res.data.forEach(item => {
              const stage = item.stage.charAt(0).toUpperCase() + item.stage.slice(1);
              const mappedStage = DEFAULT_STAGES.find(s => s.toLowerCase() === item.stage.toLowerCase()) || 'Applied';
              const c = item.candidate_details;
              
              if (c) {
                newBoard[mappedStage].push({
                  id: item.id.toString(), // Use shortlist ID as the card ID to easily update it
                  candidate_id: c.id,
                  name: `${c.first_name} ${c.last_name}`,
                  role: c.title || 'Candidate',
                  match: c.match_score || 80,
                  avatar: c.first_name ? c.first_name[0] : 'C'
                });
              }
            });
            setBoardData(newBoard);
          }
        })
        .catch(err => console.error('Error fetching shortlists', err));
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('kanban_board', JSON.stringify(boardData));
  }, [boardData]);

  useEffect(() => {
    localStorage.setItem('kanban_activities', JSON.stringify(activities));
  }, [activities]);

  const logActivity = (candidateId, text) => {
    setActivities(prev => {
      const candidateActivities = prev[candidateId] || [];
      return {
        ...prev,
        [candidateId]: [
          { id: Date.now().toString(), text, timestamp: new Date().toISOString() },
          ...candidateActivities
        ]
      };
    });
  };

  const moveCandidate = (candidateId, sourceStage, targetStage) => {
    if (sourceStage === targetStage) return;

    setBoardData(prev => {
      const sourceList = [...prev[sourceStage]];
      const targetList = [...prev[targetStage]];
      
      const candidateIndex = sourceList.findIndex(c => c.id === candidateId);
      if (candidateIndex === -1) return prev;
      
      const [candidate] = sourceList.splice(candidateIndex, 1);
      targetList.push(candidate);
      
      return {
        ...prev,
        [sourceStage]: sourceList,
        [targetStage]: targetList
      };
    });

    logActivity(candidateId, `Moved from ${sourceStage} to ${targetStage}`);
    
    // Persist to backend
    import('../services/api').then(({ default: api }) => {
      // Assuming candidateId is the shortlist ID for real data
      if (candidateId && !candidateId.toString().startsWith('c')) {
         api.patch(`/shortlists/${candidateId}/`, { stage: targetStage.toLowerCase() })
           .catch(err => console.error('Failed to update stage', err));
      }
    });
  };

  const bulkMove = (candidateIds, sourceStage, targetStage) => {
    if (sourceStage === targetStage || candidateIds.length === 0) return;

    setBoardData(prev => {
      const sourceList = [...prev[sourceStage]];
      const targetList = [...prev[targetStage]];
      
      const candidatesToMove = sourceList.filter(c => candidateIds.includes(c.id));
      const remainingSourceList = sourceList.filter(c => !candidateIds.includes(c.id));
      
      targetList.push(...candidatesToMove);
      
      return {
        ...prev,
        [sourceStage]: remainingSourceList,
        [targetStage]: targetList
      };
    });

    candidateIds.forEach(id => {
      logActivity(id, `Bulk moved from ${sourceStage} to ${targetStage}`);
    });
  };

  const addComment = (candidateId, comment) => {
    logActivity(candidateId, `Comment added: "${comment}"`);
  };

  return (
    <KanbanContext.Provider value={{
      stages: DEFAULT_STAGES,
      boardData,
      activities,
      moveCandidate,
      bulkMove,
      addComment
    }}>
      {children}
    </KanbanContext.Provider>
  );
};
