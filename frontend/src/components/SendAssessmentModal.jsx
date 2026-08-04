import React, { useState } from 'react';
import Modal from './Modal';
import { useAssessments } from '../context/AssessmentContext';

const TEST_TYPES = [
  'MCQ', 'Coding Test', 'SQL Test', 'Python Test', 'React Test', 'System Design'
];

export default function SendAssessmentModal({ candidate, onClose }) {
  const { assignAssessment } = useAssessments();
  
  const [testType, setTestType] = useState('Coding Test');
  const [difficulty, setDifficulty] = useState('Medium');
  const [duration, setDuration] = useState('60 mins');
  const [deadline, setDeadline] = useState('');
  const [autoEvaluate, setAutoEvaluate] = useState(true);

  const handleAssign = () => {
    if (!deadline) {
      alert("Please select a deadline.");
      return;
    }
    
    assignAssessment({
      candidate,
      testType,
      difficulty,
      duration,
      deadline,
      autoEvaluate
    });
    
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Assign Assessment: ${candidate.first_name} ${candidate.last_name}`} maxWidth="max-w-xl">
      <div className="space-y-6">
        
        {/* Test Type */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">Assessment Type</label>
          <div className="grid grid-cols-3 gap-3">
            {TEST_TYPES.map(type => (
              <button 
                key={type}
                onClick={() => setTestType(type)} 
                className={`py-3 px-3 text-xs font-bold rounded-lg border transition-all ${testType === type ? 'bg-primary-500/20 border-primary-500 text-primary-400 shadow-[0_0_10px_rgba(59,130,246,0.2)]' : 'bg-dark-bg border-dark-border text-gray-400 hover:border-gray-500'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-dark-border">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty</label>
            <div className="flex bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
              {['Easy', 'Medium', 'Hard'].map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setDifficulty(lvl)}
                  className={`flex-1 py-2 text-xs font-bold transition-colors ${difficulty === lvl ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-dark-hover'}`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
            <select 
              value={duration} 
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg p-2 text-sm text-white focus:border-primary-500 outline-none"
            >
              <option value="30 mins">30 mins</option>
              <option value="45 mins">45 mins</option>
              <option value="60 mins">60 mins</option>
              <option value="90 mins">90 mins</option>
              <option value="120 mins">120 mins</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Deadline</label>
            <input 
              type="date" 
              value={deadline} 
              onChange={e => setDeadline(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg p-2 text-sm text-white focus:border-primary-500 outline-none"
            />
          </div>
          <div className="flex flex-col justify-end">
            <label className="flex items-center space-x-3 cursor-pointer p-2 bg-dark-bg border border-dark-border rounded-lg">
              <input 
                type="checkbox" 
                checked={autoEvaluate} 
                onChange={(e) => setAutoEvaluate(e.target.checked)}
                className="w-4 h-4 text-primary-500 rounded border-gray-600 focus:ring-primary-500 bg-dark-hover"
              />
              <span className="text-sm font-medium text-gray-300">Enable Auto Evaluation (AI)</span>
            </label>
          </div>
        </div>

      </div>

      <div className="mt-8 pt-4 border-t border-dark-border flex justify-end space-x-3">
        <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm font-medium">Cancel</button>
        <button onClick={handleAssign} className="btn-primary py-2 px-6">
          Send Assessment Link
        </button>
      </div>
    </Modal>
  );
}
