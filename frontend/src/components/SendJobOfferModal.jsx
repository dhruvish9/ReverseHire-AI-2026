import React, { useState } from 'react';
import Modal from './Modal';
import { useJobOffers } from '../context/JobOfferContext';
import { useAuth } from '../context/AuthContext';

export default function SendJobOfferModal({ candidate, onClose }) {
  const { sendOffer } = useJobOffers();
  const { profile } = useAuth();
  
  const companyName = profile?.company_details?.name || 'ReverseHire, Inc.';
  const companyLocation = profile?.company_details?.headquarters || '123 Tech Lane, New York, NY 10001';
  
  const [salary, setSalary] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [benefits, setBenefits] = useState({
    health: true,
    stock: false,
    bonus: true,
    relocation: false
  });
  const [policyLink, setPolicyLink] = useState('https://reversehire.com/company-policy');

  const [showPreview, setShowPreview] = useState(false);

  const toggleBenefit = (key) => setBenefits(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSend = () => {
    if (!salary || !joiningDate) {
      alert("Please enter Salary and Joining Date.");
      return;
    }
    
    sendOffer({
      candidate,
      salary,
      joiningDate,
      benefits,
      policyLink
    });
    
    onClose();
  };

  if (showPreview) {
    return (
      <Modal isOpen={true} onClose={() => setShowPreview(false)} title="Offer Letter Preview" maxWidth="max-w-4xl">
        <div className="bg-white text-black p-10 rounded-lg shadow-inner font-serif h-[60vh] overflow-y-auto">
          <div className="text-center mb-8 border-b-2 border-gray-300 pb-4">
            <h1 className="text-3xl font-bold uppercase tracking-widest text-gray-800">{companyName}</h1>
            <p className="text-gray-500 mt-2">{companyLocation}</p>
          </div>
          <div className="space-y-6">
            <p className="text-right">{new Date().toLocaleDateString()}</p>
            <div>
              <p className="font-bold">{candidate.first_name} {candidate.last_name}</p>
              <p>{[candidate.city, candidate.country].filter(Boolean).join(', ') || candidate.location || 'Candidate Address'}</p>
            </div>
            <p>Dear {candidate.first_name},</p>
            <p>
              We are thrilled to formally extend this offer of employment for the position of <strong>{candidate.title || 'Software Engineer'}</strong> at {companyName}. 
              We were extremely impressed by your background and are confident that your skills will be a valuable addition to our team.
            </p>
            <h3 className="font-bold text-lg mt-6 border-b border-gray-200 pb-2">Compensation & Benefits</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Base Salary:</strong> {salary} per annum.</li>
              <li><strong>Expected Joining Date:</strong> {joiningDate}</li>
              {benefits.health && <li><strong>Health Insurance:</strong> Comprehensive medical, dental, and vision coverage.</li>}
              {benefits.bonus && <li><strong>Annual Bonus:</strong> Eligible for up to 15% annual performance bonus.</li>}
              {benefits.stock && <li><strong>Stock Options:</strong> 5,000 RSUs vesting over 4 years.</li>}
              {benefits.relocation && <li><strong>Relocation:</strong> ₹5,000 relocation stipend provided.</li>}
            </ul>
            <h3 className="font-bold text-lg mt-6 border-b border-gray-200 pb-2">Company Policies</h3>
            <p>
              Your employment is subject to the terms outlined in our company policy handbook, which can be reviewed here: <a href={policyLink} className="text-blue-600 underline">{policyLink}</a>.
            </p>
            <p className="mt-8">
              To accept this offer, please digitally sign this document via the portal. We look forward to welcoming you to the team!
            </p>
            <div className="mt-12">
              <p>Sincerely,</p>
              <p className="mt-4 font-bold">The {companyName} Hiring Team</p>
            </div>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-dark-border flex justify-end space-x-3">
          <button onClick={() => setShowPreview(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm font-medium">Back to Edit</button>
          <button onClick={handleSend} className="btn-primary py-2 px-6 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            Confirm & Send Digital Offer
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={true} onClose={onClose} title={`Draft Job Offer: ${candidate.first_name} ${candidate.last_name}`} maxWidth="max-w-2xl">
      <div className="space-y-6">
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Annual Salary / CTC</label>
            <input 
              type="text" 
              placeholder="e.g. ₹120,000 or ₹15,00,000"
              value={salary} 
              onChange={e => setSalary(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Expected Joining Date</label>
            <input 
              type="date" 
              value={joiningDate} 
              onChange={e => setJoiningDate(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-white focus:border-primary-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">Included Benefits</label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-dark-bg border border-dark-border rounded-lg hover:border-primary-500/50 transition-colors">
              <input type="checkbox" checked={benefits.health} onChange={() => toggleBenefit('health')} className="w-4 h-4 text-primary-500 rounded border-gray-600 focus:ring-primary-500 bg-dark-hover" />
              <span className="text-sm font-medium text-gray-300">Health & Wellness Insurance</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-dark-bg border border-dark-border rounded-lg hover:border-primary-500/50 transition-colors">
              <input type="checkbox" checked={benefits.stock} onChange={() => toggleBenefit('stock')} className="w-4 h-4 text-primary-500 rounded border-gray-600 focus:ring-primary-500 bg-dark-hover" />
              <span className="text-sm font-medium text-gray-300">Stock Options / RSUs</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-dark-bg border border-dark-border rounded-lg hover:border-primary-500/50 transition-colors">
              <input type="checkbox" checked={benefits.bonus} onChange={() => toggleBenefit('bonus')} className="w-4 h-4 text-primary-500 rounded border-gray-600 focus:ring-primary-500 bg-dark-hover" />
              <span className="text-sm font-medium text-gray-300">Annual Performance Bonus</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-dark-bg border border-dark-border rounded-lg hover:border-primary-500/50 transition-colors">
              <input type="checkbox" checked={benefits.relocation} onChange={() => toggleBenefit('relocation')} className="w-4 h-4 text-primary-500 rounded border-gray-600 focus:ring-primary-500 bg-dark-hover" />
              <span className="text-sm font-medium text-gray-300">Relocation Assistance</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Company Policy Link</label>
          <input 
            type="url" 
            value={policyLink} 
            onChange={e => setPolicyLink(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm text-gray-400 focus:border-primary-500 outline-none"
          />
        </div>

      </div>

      <div className="mt-8 pt-4 border-t border-dark-border flex justify-between items-center">
        <button onClick={() => setShowPreview(true)} className="text-primary-400 hover:text-primary-300 text-sm font-medium flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          Preview Offer Letter PDF
        </button>
        <div className="space-x-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm font-medium">Cancel</button>
          <button onClick={handleSend} className="btn-primary py-2 px-6">
            Send Offer
          </button>
        </div>
      </div>
    </Modal>
  );
}
