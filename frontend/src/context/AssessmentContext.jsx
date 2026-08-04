import React, { createContext, useContext, useState, useEffect } from 'react';

const AssessmentContext = createContext();

export const useAssessments = () => useContext(AssessmentContext);

export const AssessmentProvider = ({ children }) => {
  const [assessments, setAssessments] = useState([]);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('requested_assessments');
    if (saved) {
      try {
        setAssessments(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse assessments", e);
      }
    }
  }, []);

  // Save to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('requested_assessments', JSON.stringify(assessments));
  }, [assessments]);

  const assignAssessment = (assessmentDetails) => {
    const newAssessment = {
      ...assessmentDetails,
      id: Date.now().toString(),
      status: 'Pending',
      score: null,
      assignedAt: new Date().toISOString()
    };
    setAssessments(prev => [...prev, newAssessment]);
    return newAssessment;
  };

  const cancelAssessment = (assessmentId) => {
    setAssessments(prev => prev.map(item => {
      if (item.id === assessmentId) {
        return { ...item, status: 'Cancelled' };
      }
      return item;
    }));
  };

  const simulateCompletion = (assessmentId) => {
    // Generate a random score between 65 and 98
    const mockScore = Math.floor(Math.random() * (98 - 65 + 1) + 65);
    
    setAssessments(prev => prev.map(item => {
      if (item.id === assessmentId) {
        return { 
          ...item, 
          status: 'Completed', 
          score: mockScore,
          completedAt: new Date().toISOString()
        };
      }
      return item;
    }));
  };

  return (
    <AssessmentContext.Provider value={{
      assessments,
      assignAssessment,
      cancelAssessment,
      simulateCompletion
    }}>
      {children}
    </AssessmentContext.Provider>
  );
};
