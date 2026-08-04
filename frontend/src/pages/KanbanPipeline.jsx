import React, { useState } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import { useKanban } from '../context/KanbanContext';
import { MoreVertical, MessageSquare, Clock, ArrowRight } from 'lucide-react';

export default function KanbanPipeline() {
  const { stages, boardData, activities, moveCandidate, bulkMove, addComment } = useKanban();

  const [draggedCandidateId, setDraggedCandidateId] = useState(null);
  const [draggedFromStage, setDraggedFromStage] = useState(null);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  
  const [drawerCandidate, setDrawerCandidate] = useState(null);
  const [newComment, setNewComment] = useState("");
  
  // Drag and Drop Handlers
  const handleDragStart = (e, candidateId, sourceStage) => {
    setDraggedCandidateId(candidateId);
    setDraggedFromStage(sourceStage);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', candidateId); // required for Firefox
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // necessary to allow dropping
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetStage) => {
    e.preventDefault();
    if (draggedCandidateId && draggedFromStage && draggedFromStage !== targetStage) {
      moveCandidate(draggedCandidateId, draggedFromStage, targetStage);
    }
    setDraggedCandidateId(null);
    setDraggedFromStage(null);
  };

  // Selection Handlers
  const toggleSelection = (id) => {
    setSelectedCandidates(prev => 
      prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
    );
  };

  const handleBulkMove = (targetStage) => {
    if (selectedCandidates.length === 0) return;
    
    // Determine the source stages for selected candidates (for simplicity, we assume we might select from multiple, 
    // but the bulkMove action in context takes one source. Let's just iterate over stages and move them.)
    stages.forEach(stage => {
      const candidatesInStage = boardData[stage].filter(c => selectedCandidates.includes(c.id)).map(c => c.id);
      if (candidatesInStage.length > 0) {
        bulkMove(candidatesInStage, stage, targetStage);
      }
    });
    
    setSelectedCandidates([]);
  };

  // Drawer Handlers
  const handleAddComment = () => {
    if (newComment.trim() && drawerCandidate) {
      addComment(drawerCandidate.id, newComment);
      setNewComment("");
    }
  };

  return (
    <RecruiterLayout>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-4 flex-shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Hiring Pipeline (Kanban)</h1>
            <p className="text-gray-400 text-sm">Drag and drop candidates across the hiring stages.</p>
          </div>
          
          {/* Bulk Action Sticky Header */}
          {selectedCandidates.length > 0 && (
            <div className="bg-primary-500/20 border border-primary-500 rounded-lg px-4 py-2 flex items-center shadow-[0_0_15px_rgba(59,130,246,0.2)]">
              <span className="text-sm font-bold text-primary-400 mr-4">
                {selectedCandidates.length} Selected
              </span>
              <div className="flex space-x-2 items-center">
                <span className="text-xs text-gray-400 mr-2">Move to:</span>
                <select 
                  className="bg-dark-bg border border-dark-border rounded px-2 py-1 text-xs text-white outline-none"
                  onChange={(e) => {
                    if (e.target.value) {
                      handleBulkMove(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>Select Stage...</option>
                  {stages.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button 
                  onClick={() => setSelectedCandidates([])}
                  className="ml-2 text-xs text-gray-500 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Kanban Board Area */}
        <div className="flex-1 overflow-x-auto pb-4 custom-scrollbar">
          <div className="flex h-full space-x-4 min-w-max items-start">
            {stages.map(stage => (
              <div 
                key={stage}
                className="w-72 bg-dark-card border border-dark-border rounded-xl flex flex-col h-full flex-shrink-0"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage)}
              >
                {/* Column Header */}
                <div className="p-3 border-b border-dark-border flex justify-between items-center bg-dark-bg rounded-t-xl">
                  <h3 className="font-bold text-sm text-gray-200">{stage}</h3>
                  <span className="bg-dark-hover text-gray-400 text-xs font-bold px-2 py-1 rounded-full">
                    {boardData[stage].length}
                  </span>
                </div>

                {/* Candidate Cards */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                  {boardData[stage].map(candidate => (
                    <div 
                      key={candidate.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, candidate.id, stage)}
                      className="bg-dark-bg border border-dark-border p-3 rounded-lg cursor-grab hover:border-primary-500/50 transition-colors shadow-sm group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={selectedCandidates.includes(candidate.id)}
                            onChange={() => toggleSelection(candidate.id)}
                            className="w-3.5 h-3.5 text-primary-500 rounded border-gray-600 focus:ring-primary-500 bg-dark-hover cursor-pointer"
                          />
                          <div className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">
                            {candidate.avatar}
                          </div>
                          <span className="text-sm font-semibold text-white truncate max-w-[120px]">{candidate.name}</span>
                        </div>
                        <button className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-white" onClick={() => setDrawerCandidate(candidate)}>
                          <MoreVertical size={16} />
                        </button>
                      </div>
                      
                      <p className="text-xs text-gray-400 mb-3 truncate">{candidate.role}</p>
                      
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-dark-border">
                        <span className="text-[10px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded font-medium border border-green-500/20">
                          {candidate.match}% Match
                        </span>
                        <div className="flex space-x-2 text-gray-500">
                          <button onClick={() => setDrawerCandidate(candidate)} className="hover:text-primary-400 transition-colors">
                            <MessageSquare size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {boardData[stage].length === 0 && (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-xs text-gray-600 italic">Drag candidates here</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Candidate Drawer Modal (Timeline & Activity) */}
      {drawerCandidate && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-96 bg-dark-card h-full shadow-2xl border-l border-dark-border flex flex-col transform transition-transform duration-300">
            
            <div className="p-5 border-b border-dark-border flex justify-between items-center bg-dark-bg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-lg font-bold">
                  {drawerCandidate.avatar}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white leading-tight">{drawerCandidate.name}</h2>
                  <p className="text-xs text-gray-400">{drawerCandidate.role}</p>
                </div>
              </div>
              <button onClick={() => setDrawerCandidate(null)} className="text-gray-400 hover:text-white">
                <ArrowRight size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
              
              <h3 className="text-sm font-bold text-gray-300 mb-4 flex items-center">
                <Clock size={16} className="mr-2 text-primary-400" />
                Activity Timeline
              </h3>
              
              <div className="space-y-4 mb-8">
                {(activities[drawerCandidate.id] || []).length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No activity recorded yet.</p>
                ) : (
                  (activities[drawerCandidate.id] || []).map((act, i, arr) => (
                    <div key={act.id} className="flex relative">
                      {i !== arr.length - 1 && (
                        <div className="absolute top-6 left-3 bottom-[-16px] w-px bg-dark-border"></div>
                      )}
                      <div className="mr-3 mt-0.5 relative z-10">
                        <div className="w-6 h-6 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center">
                          <div className={`w-2 h-2 rounded-full ${act.text.includes('Comment') ? 'bg-blue-400' : 'bg-primary-500'}`}></div>
                        </div>
                      </div>
                      <div className="flex-1 pb-1">
                        <p className={`text-sm ${act.text.includes('Comment') ? 'text-gray-200 font-medium' : 'text-gray-400'}`}>
                          {act.text.includes('Comment') ? `"${act.text.replace('Comment added: "', '').replace('"', '')}"` : act.text}
                        </p>
                        <span className="text-[10px] text-gray-500">{new Date(act.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>

            <div className="p-4 border-t border-dark-border bg-dark-bg">
              <div className="flex items-center space-x-2">
                <input 
                  type="text" 
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                  placeholder="Add an internal comment..."
                  className="flex-1 bg-dark-card border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:border-primary-500 outline-none"
                />
                <button 
                  onClick={handleAddComment}
                  className="bg-primary-500 hover:bg-primary-600 text-white p-2 rounded-lg transition-colors"
                >
                  <MessageSquare size={16} />
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </RecruiterLayout>
  );
}
