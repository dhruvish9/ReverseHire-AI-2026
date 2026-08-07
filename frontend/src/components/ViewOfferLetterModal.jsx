import React from 'react';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';

export default function ViewOfferLetterModal({ offer, onClose }) {
  const { user, profile } = useAuth();
  
  const comp = offer.recruiter_details?.company_details || {};
  const companyName = comp.name || 'Company';
  const companyLocation = comp.headquarters || 'Corporate Headquarters';
  
  const job = offer.job_details || {};
  const jobTitle = job.title || 'Software Engineer';

  // Parse the offer_letter_text
  const lines = (offer.offer_letter_text || '').split('\n');
  
  let salary = '';
  let joiningDate = '';
  let benefits = {};
  let policyLink = '';
  
  lines.forEach(line => {
    if (line.startsWith('Salary Offered: ')) salary = line.replace('Salary Offered: ', '');
    else if (line.startsWith('Joining Date: ')) joiningDate = line.replace('Joining Date: ', '');
    else if (line.startsWith('Policy: ')) policyLink = line.replace('Policy: ', '');
    else if (line.startsWith('Benefits: ')) {
      try {
        benefits = JSON.parse(line.replace('Benefits: ', ''));
      } catch (e) {
        console.error("Could not parse benefits");
      }
    }
  });

  return (
    <Modal isOpen={true} onClose={onClose} title="Offer Letter PDF" maxWidth="max-w-4xl">
      <div className="bg-white text-black p-10 rounded-lg shadow-inner font-serif h-[60vh] overflow-y-auto">
        <div className="text-center mb-8 border-b-2 border-gray-300 pb-4">
          <h1 className="text-3xl font-bold uppercase tracking-widest text-gray-800">{companyName}</h1>
          <p className="text-gray-500 mt-2">{companyLocation}</p>
        </div>
        <div className="space-y-6">
          <p className="text-right">{new Date(offer.created_at || Date.now()).toLocaleDateString()}</p>
          <div>
            <p className="font-bold">{user?.first_name} {user?.last_name}</p>
            <p>{profile?.location || 'Candidate Address'}</p>
          </div>
          <p>Dear {user?.first_name},</p>
          <p>
            We are thrilled to formally extend this offer of employment for the position of <strong>{jobTitle}</strong> at {companyName}. 
            We were extremely impressed by your background and are confident that your skills will be a valuable addition to our team.
          </p>
          <h3 className="font-bold text-lg mt-6 border-b border-gray-200 pb-2">Compensation & Benefits</h3>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Base Salary:</strong> {salary} per annum.</li>
            <li><strong>Expected Joining Date:</strong> {joiningDate}</li>
            {benefits.health && <li><strong>Health Insurance:</strong> Comprehensive medical, dental, and vision coverage.</li>}
            {benefits.bonus && <li><strong>Annual Bonus:</strong> Eligible for up to 15% annual performance bonus.</li>}
            {benefits.stock && <li><strong>Stock Options:</strong> 5,000 RSUs vesting over 4 years.</li>}
            {benefits.relocation && <li><strong>Relocation:</strong> Relocation stipend provided.</li>}
          </ul>
          <h3 className="font-bold text-lg mt-6 border-b border-gray-200 pb-2">Company Policies</h3>
          <p>
            Your employment is subject to the terms outlined in our company policy handbook, which can be reviewed here: <a href={policyLink} className="text-blue-600 underline" target="_blank" rel="noreferrer">{policyLink}</a>.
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
        <button onClick={onClose} className="px-6 py-2 text-gray-400 border border-dark-border rounded-lg hover:text-white transition-colors text-sm font-medium">Close PDF</button>
      </div>
    </Modal>
  );
}
