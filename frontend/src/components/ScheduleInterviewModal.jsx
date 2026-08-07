import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useInterviews } from '../context/InterviewContext';

const INTERVIEWERS = [
  'Rahul Sharma (Lead Engineer)',
  'Priya Patel (Engineering Manager)',
  'Anjali Gupta (HR Manager)',
  'Vikram Singh (Regional Manager)'
];

const TEMPLATES = {
  Technical: {
    subject: 'Invitation: Technical Interview - ReverseHire',
    body: (name, date, time, link) => `Hi ${name},\n\nWe were impressed by your profile and would like to invite you to a Technical Interview.\n\nDate: ${date}\nTime: ${time}\nLink: ${link}\n\nPlease let us know if you need to reschedule.\n\nBest,\nReverseHire Team`
  },
  HR: {
    subject: 'Invitation: HR Round - ReverseHire',
    body: (name, date, time, link) => `Hi ${name},\n\nCongratulations on clearing the initial rounds! We would like to invite you for an HR discussion.\n\nDate: ${date}\nTime: ${time}\nLocation: ${link}\n\nLooking forward to speaking with you.\n\nBest,\nReverseHire Team`
  }
};

export default function ScheduleInterviewModal({ candidate, onClose }) {
  const { scheduleInterview } = useInterviews();
  
  const [roundType, setRoundType] = useState('Technical');
  const [meetingType, setMeetingType] = useState('Online');
  const [platform, setPlatform] = useState('Google Meet');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [interviewer, setInterviewer] = useState(INTERVIEWERS[0]);

  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // Generate a mock link or location
  const getMeetingLink = () => {
    if (meetingType === 'Offline') return 'ReverseHire HQ, 123 Tech Lane, NY';
    return platform === 'Google Meet' ? 'https://meet.google.com/mock-link-xyz' : 'https://zoom.us/j/mock123456';
  };

  useEffect(() => {
    const template = TEMPLATES[roundType];
    const link = getMeetingLink();
    setEmailSubject(template.subject);
    setEmailBody(template.body(candidate.first_name, date || '[Select Date]', time || '[Select Time]', link));
  }, [roundType, meetingType, platform, date, time, candidate]);

  const handleSchedule = async () => {
    if (!date || !time) {
      alert("Please select a date and time.");
      return;
    }
    
    try {
      await scheduleInterview({
        candidate,
        roundType,
        meetingType,
        platform,
        date,
        time,
        interviewer,
        link: getMeetingLink(),
        emailBody // Pass the generated email body to the backend
      });
      alert('Invitation sent successfully!');
      onClose();
    } catch (err) {
      alert('Failed to send invitation. Please try again.');
    }
  };

  const handleDownloadICS = () => {
    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:Interview with ${candidate.first_name} ${candidate.last_name}\nDESCRIPTION:${roundType} Round\nLOCATION:${getMeetingLink()}\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview_${candidate.first_name}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Schedule Interview: ${candidate.first_name} ${candidate.last_name}`} maxWidth="max-w-3xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Col: Settings */}
        <div className="space-y-5 border-r border-dark-border pr-6">
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Round Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setRoundType('Technical')} 
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors ${roundType === 'Technical' ? 'bg-primary-500 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400 hover:border-gray-500'}`}
              >
                Technical Round
              </button>
              <button 
                onClick={() => setRoundType('HR')} 
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors ${roundType === 'HR' ? 'bg-primary-500 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400 hover:border-gray-500'}`}
              >
                HR Round
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Meeting Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setMeetingType('Online')} 
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors ${meetingType === 'Online' ? 'bg-primary-500 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400 hover:border-gray-500'}`}
              >
                Online Meeting
              </button>
              <button 
                onClick={() => setMeetingType('Offline')} 
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors ${meetingType === 'Offline' ? 'bg-primary-500 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400 hover:border-gray-500'}`}
              >
                Offline / On-site
              </button>
            </div>
          </div>

          {meetingType === 'Online' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
              <select 
                value={platform} 
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
              >
                <option value="Google Meet">Google Meet (Auto-generate link)</option>
                <option value="Zoom">Zoom (Auto-generate link)</option>
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={e => setDate(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
                style={{ colorScheme: 'dark' }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Time</label>
              <input 
                type="time" 
                value={time} 
                onChange={e => setTime(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Interviewer</label>
            <select 
              value={interviewer} 
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
            >
              {INTERVIEWERS.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>

        </div>

        {/* Right Col: Email Preview */}
        <div className="flex flex-col">
          <h4 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">Email Preview</h4>
          <div className="flex-1 bg-dark-bg border border-dark-border rounded-lg p-4 flex flex-col">
            <div className="border-b border-dark-border pb-3 mb-3">
              <span className="text-xs text-gray-500 block mb-1">Subject</span>
              <p className="text-sm text-white font-medium">{emailSubject}</p>
            </div>
            <div className="flex-1">
              <span className="text-xs text-gray-500 block mb-1">Body</span>
              <textarea 
                value={emailBody}
                onChange={e => setEmailBody(e.target.value)}
                className="w-full h-48 bg-transparent text-sm text-gray-300 resize-none outline-none"
              />
            </div>
          </div>
        </div>

      </div>

      <div className="mt-6 pt-4 border-t border-dark-border flex justify-between items-center">
        <button onClick={handleDownloadICS} className="text-primary-400 hover:text-primary-300 text-sm font-medium flex items-center">
          <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Download Calendar Invite (.ics)
        </button>
        <div className="space-x-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm font-medium">Cancel</button>
          <button onClick={handleSchedule} className="btn-primary py-2 px-6 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            Send Invite & Schedule
          </button>
        </div>
      </div>
    </Modal>
  );
}
