import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import api from '../services/api';
import { jsPDF } from 'jspdf';

export default function ResumeAnalyzerModal({ candidateId, candidateName, onClose }) {
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    if (candidateId) {
      fetchAnalysis();
    }
  }, [candidateId]);

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/candidates/${candidateId}/resume-analysis/`);
      setAnalysis(res.data);
    } catch (err) {
      console.error('Failed to fetch resume analysis', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (analysis.resume_url) {
      const url = analysis.resume_url.startsWith('http') 
        ? analysis.resume_url 
        : `http://localhost:8000${analysis.resume_url}`;
      window.open(url, '_blank');
    } else {
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.text(`Resume: ${candidateName}`, 20, 20);
      
      doc.setFontSize(12);
      const text = analysis.raw_text || 'No resume content available.';
      const lines = doc.splitTextToSize(text, 170);
      
      let y = 35;
      lines.forEach(line => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }
        doc.text(line, 20, y);
        y += 7;
      });
      
      doc.save(`${candidateName.replace(/\s+/g, '_')}_Resume.pdf`);
    }
  };

  if (!candidateId) return null;

  return (
    <Modal isOpen={!!candidateId} onClose={onClose} title={`AI Resume Analysis - ${candidateName}`} maxWidth="max-w-6xl">
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : analysis ? (
        <div className="space-y-6">
          {/* Header Action & Top Scores */}
          <div className="flex flex-col md:flex-row md:items-center justify-between bg-dark-card border border-dark-border p-6 rounded-xl">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Resume Score: <span className="text-primary-400">{analysis.ats_score}/100</span></h2>
              <p className="text-gray-400">Our AI has parsed and evaluated this candidate's resume for ATS compatibility and overall strength.</p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center space-x-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full border-4 border-green-500 flex items-center justify-center text-lg font-bold text-white mb-1">
                  {analysis.grammar_score}
                </div>
                <span className="text-xs text-gray-400 uppercase tracking-wider">Grammar</span>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full border-4 border-blue-500 flex items-center justify-center text-lg font-bold text-white mb-1">
                  {analysis.formatting_score}
                </div>
                <span className="text-xs text-gray-400 uppercase tracking-wider">Formatting</span>
              </div>
              <button 
                onClick={handleDownload}
                className="ml-4 btn-secondary py-2 px-4 flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left Column */}
            <div className="space-y-6">
              {/* Strengths */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-green-400 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Strengths
                </h3>
                <ul className="space-y-3">
                  {analysis.strengths.map((str, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-green-500 mr-2">•</span>
                      <span className="text-gray-300 text-sm">{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Achievements */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-primary-400 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                  Measurable Achievements Found
                </h3>
                <ul className="space-y-3">
                  {analysis.achievements.map((ach, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-primary-500 mr-2">→</span>
                      <span className="text-gray-300 text-sm">{ach}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Keyword Density */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4">Keyword Density</h3>
                <div className="flex flex-wrap gap-3">
                  {analysis.keyword_density.map((kw, idx) => (
                    <div key={idx} className="bg-dark-bg border border-dark-border px-3 py-1.5 rounded-lg flex items-center space-x-2">
                      <span className="text-gray-300 text-sm">{kw.keyword}</span>
                      <span className="bg-primary-500/20 text-primary-400 text-xs px-2 py-0.5 rounded-full">{kw.count}x</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Weaknesses */}
              <div className="bg-dark-card border border-red-500/30 p-6 rounded-xl">
                <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Weaknesses
                </h3>
                <ul className="space-y-3">
                  {analysis.weaknesses.map((weak, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      <span className="text-gray-300 text-sm">{weak}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Missing Skills */}
              <div className="bg-dark-card border border-yellow-500/30 p-6 rounded-xl">
                <h3 className="text-lg font-bold text-yellow-400 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  Missing Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.missing_skills.map((skill, idx) => (
                    <span key={idx} className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-3 py-1 rounded-lg text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Weak Sections */}
              <div className="bg-dark-card border border-dark-border p-6 rounded-xl">
                <h3 className="text-lg font-bold text-gray-400 mb-4">Underdeveloped Sections</h3>
                <div className="flex flex-col space-y-2">
                  {analysis.weak_sections.map((sec, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-dark-bg p-3 rounded-lg border border-dark-border">
                      <span className="text-gray-300 text-sm">{sec}</span>
                      <span className="text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded">Needs Detail</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500 py-12">Failed to load analysis.</div>
      )}
    </Modal>
  );
}
