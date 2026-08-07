import React, { createContext, useContext, useState, useEffect } from 'react';

const InterviewContext = createContext();

export const useInterviews = () => useContext(InterviewContext);

export const InterviewProvider = ({ children }) => {
  const [interviews, setInterviews] = useState([]);

  // Fetch from backend
  useEffect(() => {
    if (!localStorage.getItem('access_token')) return;
    
    import('../services/api').then(({ default: api }) => {
      api.get('/invitations/')
        .then(res => {
          if (res.data) {
            setInterviews(res.data.results || res.data || []);
          }
        })
        .catch(err => console.error('Failed to fetch invitations', err));
    });
  }, []);

  const scheduleInterview = async (interviewDetails) => {
    try {
      const { default: api } = await import('../services/api');
      
      const payload = {
        candidate: interviewDetails.candidate?.id,
        message: interviewDetails.emailBody || 'You have been invited for an interview.'
      };

      const res = await api.post('/invitations/', payload);
      
      if (res.data) {
        setInterviews(prev => [...prev, res.data]);
        return res.data;
      }
    } catch (err) {
      console.error('Failed to send interview invitation:', err);
      throw err;
    }
  };

  const rescheduleInterview = (interviewId, newDate, newTime) => {
    setInterviews(prev => prev.map(item => {
      if (item.id === interviewId) {
        return { ...item, date: newDate, time: newTime, status: 'Rescheduled' };
      }
      return item;
    }));
  };

  const cancelInterview = (interviewId) => {
    setInterviews(prev => prev.map(item => {
      if (item.id === interviewId) {
        return { ...item, status: 'Cancelled' };
      }
      return item;
    }));
  };

  const sendReminder = (interviewId) => {
    // In a real app, this would trigger a backend API to send an email.
    // For now, we just mock the success.
    console.log(`Reminder sent for interview ${interviewId}`);
    alert('Interview reminder email sent successfully!');
  };

  return (
    <InterviewContext.Provider value={{
      interviews,
      scheduleInterview,
      rescheduleInterview,
      cancelInterview,
      sendReminder
    }}>
      {children}
    </InterviewContext.Provider>
  );
};
