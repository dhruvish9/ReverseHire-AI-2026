import React, { useState } from 'react';
import Modal from './Modal';
import { useShortlist } from '../context/ShortlistContext';

const FOLDERS = ['Favorites', 'Frontend', 'Backend', 'AI', 'Cloud'];
const COLORS = [
  { name: 'Red', class: 'bg-red-500' },
  { name: 'Green', class: 'bg-green-500' },
  { name: 'Blue', class: 'bg-blue-500' },
  { name: 'Yellow', class: 'bg-yellow-500' },
  { name: 'Purple', class: 'bg-purple-500' },
  { name: 'Gray', class: 'bg-gray-500' },
];

export default function AddToShortlistModal({ candidate, candidates, onClose }) {
  const { addToShortlist } = useShortlist();
  
  const isBulk = Array.isArray(candidates) && candidates.length > 0;
  const targetCandidates = isBulk ? candidates : [candidate];

  const [folder, setFolder] = useState('Favorites');
  const [color, setColor] = useState('Gray');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [notes, setNotes] = useState('');

  if (!candidate && !isBulk) return null;

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSave = () => {
    targetCandidates.forEach(c => {
      addToShortlist(c, { folder, color, tags, notes });
    });
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={isBulk ? `Shortlist ${candidates.length} Candidates` : `Shortlist ${candidate.first_name}`} maxWidth="max-w-md">
      <div className="space-y-5">
        
        {/* Folder Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Select Folder</label>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {FOLDERS.map(f => (
              <button
                key={f}
                onClick={() => setFolder(f)}
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors ${folder === f ? 'bg-primary-500 border-primary-500 text-white' : 'bg-dark-bg border-dark-border text-gray-400 hover:border-gray-500'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Color Label */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Color Label</label>
          <div className="flex space-x-3">
            {COLORS.map(c => (
              <button
                key={c.name}
                onClick={() => setColor(c.name)}
                className={`w-8 h-8 rounded-full ${c.class} border-2 transition-transform ${color === c.name ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-50 hover:opacity-100'}`}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Tags (Press Enter)</label>
          <div className="bg-dark-bg border border-dark-border rounded-lg p-2 flex flex-wrap gap-2 items-center">
            {tags.map(tag => (
              <span key={tag} className="flex items-center px-2 py-1 bg-dark-hover rounded text-xs text-gray-300">
                {tag}
                <button onClick={() => handleRemoveTag(tag)} className="ml-1 text-gray-500 hover:text-white">&times;</button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="bg-transparent border-none outline-none text-sm text-white flex-1 min-w-[100px]"
              placeholder="e.g. React, Urgent..."
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Internal Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-sm text-white h-24 focus:border-primary-500 outline-none"
            placeholder={isBulk ? "Add a note for all selected candidates..." : `Add a note about ${candidate.first_name}...`}
          />
        </div>

        <div className="pt-4 flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm font-medium">Cancel</button>
          <button onClick={handleSave} className="btn-primary py-2 px-6">Save to Shortlist</button>
        </div>

      </div>
    </Modal>
  );
}
