import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { Target, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { candidateService } from '../services/api';

const mockQuestions = [
  { id: 1, type: 'Technical', question: 'Explain how React\'s Virtual DOM works.', answer: 'React creates an in-memory data structure cache, computes the resulting differences, and then updates the browser\'s displayed DOM efficiently. This is called reconciliation.' },
  { id: 2, type: 'HR', question: 'Tell me about a time you handled a conflict in your team.', answer: 'Use the STAR method: Situation, Task, Action, Result. Focus on active listening, empathy, and working towards a shared goal.' },
  { id: 3, type: 'Technical', question: 'What are the differences between SQL and NoSQL?', answer: 'SQL databases are relational, have predefined schema, and use structured query language. NoSQL databases are non-relational, have dynamic schema for unstructured data.' }
];

export default function InterviewPrepPage() {
  const [questions, setQuestions] = useState(mockQuestions);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('All');

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await candidateService.getInterviewPrep({ category: filter });
      const data = res.data;
      const generated = [];
      let id = 1;
      (data.hr_questions || []).forEach(q => {
        generated.push({ id: id++, type: 'HR', question: q, answer: 'Use the STAR method: describe the Situation, your Task, the Action you took, and the Result achieved.' });
      });
      (data.technical_questions || []).forEach(q => {
        generated.push({ id: id++, type: 'Technical', question: q, answer: 'Think through the core concepts, then walk through your approach step-by-step.' });
      });
      if (generated.length > 0) setQuestions(generated);
      else setQuestions(mockQuestions); // fallback to mock if Ollama returns empty
    } catch (e) {
      console.error('Interview prep generation failed:', e);
      // Keep existing questions on error
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'All' ? questions : questions.filter(q => q.type === filter);

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
        
        <div className="glass-panel p-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Target className="w-8 h-8 text-emerald-400" /> Interview Prep
            </h1>
            <p className="text-gray-400 mt-2">AI-generated interview questions based on your profile and target roles.</p>
          </div>
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary py-2 px-6 flex items-center gap-2"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            Generate New
          </button>
        </div>

        <div className="flex gap-2">
          {['All', 'Technical', 'HR'].map(cat => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${filter === cat ? 'bg-emerald-500 text-white' : 'bg-dark-card border border-dark-border text-gray-400 hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.map(q => (
            <div key={q.id} className="glass-card overflow-hidden">
              <button 
                onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}
                className="w-full p-6 text-left flex justify-between items-center hover:bg-white/5 transition-colors"
              >
                <div>
                  <span className={`text-xs font-bold px-2 py-1 rounded mb-2 inline-block ${q.type === 'Technical' ? 'bg-primary-500/20 text-primary-400' : 'bg-purple-500/20 text-purple-400'}`}>
                    {q.type}
                  </span>
                  <h3 className="text-lg font-semibold text-white">{q.question}</h3>
                </div>
                {expandedId === q.id ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
              </button>
              
              {expandedId === q.id && (
                <div className="p-6 pt-0 border-t border-dark-border mt-4">
                  <h4 className="text-sm font-bold text-emerald-400 mb-2">AI Suggested Answer Strategy:</h4>
                  <p className="text-gray-300 leading-relaxed">{q.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

      </motion.div>
    </DashboardLayout>
  );
}
