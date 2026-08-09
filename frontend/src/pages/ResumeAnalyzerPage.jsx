import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { aiService, candidateService } from '../services/api';
import { UploadCloud, FileText, CheckCircle, AlertCircle, RefreshCw, Star, Copy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ResumeAnalyzerPage() {
  const { profile, refreshProfile } = useAuth();
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');
  const [existingAnalysis, setExistingAnalysis] = useState(null);

  // Load any existing analysis on mount
  useEffect(() => {
    candidateService.getAnalysis()
      .then(res => setExistingAnalysis(res.data))
      .catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!file && !text) return;
    setLoading(true);
    try {
      let data;
      if (activeTab === 'upload' && file) {
        // Upload the file - backend handles ML pipeline + ATS scoring
        const res = await candidateService.uploadResume(file);
        // After upload, fetch the detailed analysis
        const analysisRes = await candidateService.getAnalysis();
        data = {
          ats_score: res.data.profile?.ats_score ?? analysisRes.data?.ats_score ?? 0,
          extracted_skills: analysisRes.data?.extracted_skills || [],
          suggestions: analysisRes.data?.suggestions || [],
          resume_category: res.data.profile?.resume_category,
          breakdown: analysisRes.data?.breakdown || {},
          word_count: analysisRes.data?.word_count || 0,
        };
        // Refresh profile so dashboard shows updated ATS score
        await refreshProfile();
      } else {
        // Paste mode - use the AI analyze endpoint
        const res = await aiService.analyzeResume(text, profile?.id);
        data = res.data;
        await refreshProfile();
      }
      setResults(data);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Analysis failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const atsScore = results?.ats_score ?? results?.score ?? existingAnalysis?.ats_score ?? profile?.ats_score ?? 0;

  // Poll for suggestions if they are being generated in the background
  useEffect(() => {
    let intervalId;
    const currentAnalysis = results || existingAnalysis;
    
    // If we have an analysis but no suggestions (which means it's still generating in background)
    if (currentAnalysis && (!currentAnalysis.suggestions || currentAnalysis.suggestions.length === 0)) {
      intervalId = setInterval(async () => {
        try {
          const res = await candidateService.getAnalysis();
          if (res.data && res.data.suggestions && res.data.suggestions.length > 0) {
            if (results) {
              setResults(prev => ({ ...prev, suggestions: res.data.suggestions }));
            } else {
              setExistingAnalysis(res.data);
            }
            clearInterval(intervalId);
          }
        } catch (error) {
          // Ignore errors during polling
        }
      }, 3000);
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [results, existingAnalysis]);

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">

        <div className="glass-panel p-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h1 className="text-3xl font-black text-white mb-4">AI Resume Analyzer</h1>
            <p className="text-gray-400">
              Upload your resume or paste its contents to get an instant ATS score, skill extraction,
              and AI-powered improvements using our ML models + Gemma 3:1b.
            </p>
          </div>

          <div className="flex justify-center mb-6">
            <div className="bg-dark-bg p-1 rounded-lg border border-dark-border inline-flex">
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-6 py-2 rounded-md font-medium transition-colors ${activeTab === 'upload' ? 'bg-dark-card text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                Upload File
              </button>
              <button
                onClick={() => setActiveTab('paste')}
                className={`px-6 py-2 rounded-md font-medium transition-colors ${activeTab === 'paste' ? 'bg-dark-card text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                Paste Text
              </button>
            </div>
          </div>

          {activeTab === 'upload' ? (
            <div className="border-2 border-dashed border-dark-border hover:border-primary-500 transition-colors rounded-2xl p-12 text-center bg-dark-bg/50 cursor-pointer relative">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="resume-upload"
                accept=".pdf,.doc,.docx,.txt"
              />
              <UploadCloud className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-white font-semibold mb-2">Drag and drop your resume</p>
              <p className="text-gray-500 text-sm mb-4">PDF, DOCX, or TXT up to 5MB</p>
              {file ? (
                <p className="text-primary-400 font-semibold text-sm">✓ {file.name}</p>
              ) : (
                <span className="btn-primary py-2 px-6 text-sm pointer-events-none">Browse File</span>
              )}
            </div>
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-64 input-field resize-none"
              placeholder="Paste your resume content here (include skills, experience, education)..."
            />
          )}

          <div className="mt-6 flex justify-center">
            <button
              onClick={handleAnalyze}
              disabled={loading || (!file && !text)}
              className="btn-primary py-3 px-12 text-lg font-bold flex items-center gap-3"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Analyzing with ML Pipeline...
                </>
              ) : 'Analyze Resume'}
            </button>
          </div>
        </div>

        {/* Existing analysis notice */}
        {existingAnalysis && !results && (
          <div className="glass-panel p-4 flex items-center gap-3 text-gray-400 text-sm">
            <FileText className="w-5 h-5 text-primary-400" />
            Previous analysis found from {new Date(existingAnalysis.created_at).toLocaleDateString()}. Upload a new resume to refresh.
          </div>
        )}

        {/* Results */}
        {(results || existingAnalysis) && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT SIDE: ATS Score, Skills, Breakdown */}
            <div className="lg:col-span-4 space-y-8">
              <div className="glass-card p-8 flex flex-col items-center justify-start text-center">
                <h3 className="text-xl font-bold text-gray-300 mb-8">ATS Score</h3>
                <div className="relative w-48 h-48 mb-6">
                  <svg className="w-full h-full transform -rotate-90 drop-shadow-xl" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" className="stroke-dark-border" strokeWidth="10" fill="none" />
                    <circle
                      cx="50" cy="50" r="42"
                      stroke={atsScore >= 75 ? '#10b981' : atsScore >= 50 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={`${(atsScore / 100) * 263.9} 263.9`}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl font-black text-white">{atsScore}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <div className={`w-3 h-3 rounded-full ${atsScore >= 75 ? 'bg-emerald-500' : atsScore >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                  <p className="text-sm font-medium text-gray-400">
                    {atsScore >= 75 ? 'Strong match for most roles' :
                     atsScore >= 50 ? 'Moderate – improve keywords' :
                     'Needs significant improvement'}
                  </p>
                </div>
                {(results?.resume_category || profile?.resume_category) && (
                  <div className="mt-2 px-4 py-1.5 bg-primary-500/10 text-primary-500 border border-primary-500/20 text-sm rounded-full font-bold shadow-sm">
                    {results?.resume_category || profile?.resume_category}
                  </div>
                )}
              </div>

              {/* Extracted Skills */}
              {(results?.extracted_skills || existingAnalysis?.extracted_skills || []).length > 0 && (
                <div className="glass-card p-6">
                  <h4 className="text-primary-400 font-semibold mb-4 flex items-center gap-2">
                    <Star className="w-5 h-5" /> Extracted Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(results?.extracted_skills || existingAnalysis?.extracted_skills || []).map((skill, i) => (
                      <span key={i} className="px-3 py-1.5 bg-primary-500/10 border border-primary-500/20 text-primary-500 text-sm rounded-full font-semibold shadow-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Breakdown */}
              {results?.breakdown && Object.keys(results.breakdown).length > 0 && (
                <div className="glass-card p-6">
                  <h4 className="text-emerald-400 font-semibold mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" /> Score Breakdown
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(results.breakdown).map(([key, val]) => (
                      <div key={key} className="flex items-center gap-3">
                        <span className="text-gray-400 text-sm w-32 capitalize">{key.replace(/_/g, ' ')}</span>
                        <div className="flex-1 bg-dark-bg rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-primary-500 to-accent-cyan"
                            style={{ width: `${Math.min(val, 100)}%` }}
                          />
                        </div>
                        <span className="text-white text-sm font-bold w-10 text-right">{val}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT SIDE: Suggestions Table */}
            <div className="glass-card p-6 lg:col-span-8 flex flex-col h-full">
              <div className="flex justify-between items-center border-b border-dark-border pb-4 mb-4">
                <h3 className="text-xl font-bold text-amber-500 flex items-center gap-2">
                  <AlertCircle className="w-6 h-6" /> Improvement Suggestions
                </h3>
              </div>
              
              <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {(() => {
                  if (results?.suggestions?.length > 0) return results.suggestions;
                  if (existingAnalysis?.suggestions?.length > 0) return existingAnalysis.suggestions;
                  if (loading || (results && (!results.suggestions || results.suggestions.length === 0))) return ['Generating AI suggestions... Please wait a few seconds.'];
                  return ['Upload a resume to get AI-powered suggestions'];
                })().map((item, i) => {
                  if (typeof item === 'string') {
                    return (
                      <div key={i} className="p-4 rounded-xl border border-dark-border bg-dark-bg/50 hover:bg-dark-bg transition-colors flex gap-3">
                        <span className="text-amber-500 shrink-0 mt-0.5">💡</span>
                        <p className="text-gray-300 text-sm leading-relaxed">{item}</p>
                      </div>
                    );
                  }
                  
                  return (
                    <div key={i} className="p-4 rounded-xl border border-dark-border bg-dark-bg/50 hover:bg-dark-bg transition-colors flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-3">
                          <span className="text-amber-500 shrink-0 mt-0.5">💡</span>
                          <div>
                            <h4 className="text-white font-semibold text-sm mb-1">{item.title || item.suggestion || 'Suggestion'}</h4>
                            <div className="text-gray-400 text-sm leading-relaxed">
                              {item.reason && <p className="mb-1">{item.reason}</p>}
                              {item.recommendation && <p className="text-primary-400">{item.recommendation}</p>}
                              {!item.reason && !item.recommendation && <p>{item.description || item.action}</p>}
                            </div>
                          </div>
                        </div>
                        {item.priority && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap ${
                            item.priority?.toLowerCase() === 'high' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                            item.priority?.toLowerCase() === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                            'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          }`}>
                            {item.priority}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
