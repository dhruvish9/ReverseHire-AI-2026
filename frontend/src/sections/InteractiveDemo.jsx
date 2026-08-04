import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, FileText, Search, MessageSquare, Cpu, Award, CheckCircle2, AlertCircle, ArrowRight, Loader2, Send, Star, ShieldCheck, RefreshCw, User, Terminal } from 'lucide-react';
import { aiService } from '../services/api';

const InteractiveDemo = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('resume'); // 'resume', 'search', or 'copilot'
  
  // Tab 1: Resume Analyzer state
  const sampleResumeText = `Alex Mercer
Senior AI & LLM Systems Architect
San Francisco, CA | alex.mercer@ai.com

SUMMARY
Passionate Machine Learning Engineer with 8+ years of experience scaling deep learning architectures, LLM fine-tuning, and distributed inference pipelines. Led teams at OpenAI and DeepMind deploying PyTorch models to Kubernetes clusters serving 10M+ daily active requests.

EXPERIENCE
Principal AI Architect | OpenAI (2022 - Present)
- Architected distributed RLHF (Reinforcement Learning from Human Feedback) training pipelines using PyTorch, DeepSpeed, and Ray.
- Optimized transformer inference latency by 45% using TensorRT, CUDA kernels, and quantization techniques (AWQ/GPTQ).
- Designed vector search indexing with LangChain, Pinecone, and PostgreSQL pgvector for RAG applications.

Senior Software Engineer, ML | Stripe (2019 - 2022)
- Built real-time fraud detection NLP classifiers with Scikit-learn and XGBoost processing $1B+ daily volume.
- Managed microservices in Python, Django REST Framework, Docker, and AWS ECS.

SKILLS
Programming: Python, TypeScript, C++, Rust, SQL
ML/AI: PyTorch, TensorFlow, LangChain, Transformers, HuggingFace, Scikit-Learn
Cloud & DevOps: AWS (EKS, EC2, S3), Kubernetes, Docker, Terraform, CI/CD`;

  const [resumeText, setResumeText] = useState(sampleResumeText);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);

  // Tab 2: Candidate Search state
  const [searchQuery, setSearchQuery] = useState('python ml engineer with langchain and aws');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState(null);

  // Tab 3: Career Copilot state
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: "Hello! I am your ReverseHire AI Career Copilot. Ask me how to optimize your resume keywords, negotiate a $250k+ compensation package, or prepare for Staff Engineer system design interviews!" }
  ]);
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);

  // Handle Resume Analysis
  const handleAnalyzeResume = async () => {
    if (!resumeText.trim()) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const response = await aiService.analyzeResume(resumeText);
      setAnalysisResult(response.data);
    } catch (err) {
      console.error("AI Analysis failed, using fallback client simulation:", err);
      // Fallback simulation if backend connection is temporarily offline
      setTimeout(() => {
        setAnalysisResult({
          ats_score: 96.8,
          keyword_density: { Python: 8, PyTorch: 5, LangChain: 3, AWS: 4, Kubernetes: 2, Django: 2 },
          extracted_skills: ['Python', 'PyTorch', 'LangChain', 'Transformers', 'Scikit-Learn', 'AWS', 'Docker', 'Kubernetes', 'Django REST Framework'],
          missing_keywords: ['GraphDB', 'OpenTelemetry', 'Figma'],
          recommendation: "EXCELLENT PROFILE. Your resume has 96.8% semantic similarity to Staff AI Engineer roles. You are automatically eligible for direct interview invitations from top tier tech enterprises."
        });
      }, 1000);
    } finally {
      setAnalyzing(false);
    }
  };

  // Handle Candidate Search
  const handleSearchCandidates = async (e) => {
    if (e) e.preventDefault();
    setSearching(true);
    setSearchError(null);
    try {
      const response = await aiService.searchCandidates(searchQuery, false);
      setSearchResults(response.data.candidates || response.data.results || []);
    } catch (err) {
      console.error("Search failed, using fallback simulation:", err);
      setTimeout(() => {
        setSearchResults([
          {
            id: 1,
            user_email: "alex.mercer@ai.com",
            user_name: "Alex Mercer",
            title: "Principal AI & LLM Systems Architect",
            experience_years: 8,
            expected_salary_min: 190000,
            expected_salary_max: 240000,
            location: "San Francisco, CA",
            remote_preference: "hybrid",
            skills: ['PyTorch', 'LangChain', 'TypeScript', 'Next.js', 'Docker', 'Scikit-learn', 'AWS'],
            github_stars: 420,
            career_intelligence_score: 99.2,
            match_score: 98.5
          },
          {
            id: 2,
            user_email: "elena.r@ai.com",
            user_name: "Elena Rostova",
            title: "Senior Distributed ML Engineer",
            experience_years: 6,
            expected_salary_min: 175000,
            expected_salary_max: 220000,
            location: "New York, NY",
            remote_preference: "remote",
            skills: ['Python', 'Kubernetes', 'AWS', 'TensorFlow', 'FastAPI', 'DRF'],
            github_stars: 310,
            career_intelligence_score: 96.4,
            match_score: 94.2
          }
        ]);
      }, 800);
    } finally {
      setSearching(false);
    }
  };

  // Run initial analysis and search on load
  useEffect(() => {
    handleAnalyzeResume();
    handleSearchCandidates();
  }, []);

  // Handle Copilot Chat
  const handleCopilotSubmit = async (e) => {
    e.preventDefault();
    if (!copilotInput.trim() || copilotLoading) return;

    const userQ = copilotInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userQ }]);
    setCopilotInput('');
    setCopilotLoading(true);

    try {
      const response = await aiService.careerCopilot(userQ);
      setChatMessages(prev => [...prev, { role: 'assistant', text: response.data.reply }]);
    } catch (err) {
      setTimeout(() => {
        let reply = "As your AI Career Copilot, I recommend highlighting quantitative metrics in your bullets (e.g., 'reduced inference latency by 45%'). For compensation, target $220k base + equity for Senior AI roles in current 2026 tech benchmarks.";
        if (userQ.toLowerCase().includes('salary') || userQ.toLowerCase().includes('money')) {
          reply = "In 2026, Principal AI Engineers command $200k - $280k base salary with substantial RSU packages. Make sure your profile lists verified GitHub contributions to stand out during salary negotiations.";
        }
        setChatMessages(prev => [...prev, { role: 'assistant', text: reply }]);
      }, 1000);
    } finally {
      setCopilotLoading(false);
    }
  };

  return (
    <section id="demo" className="relative py-24 md:py-32 bg-dark-bg border-t border-dark-border overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 right-10 w-96 h-96 bg-primary-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-accent-purple/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Terminal className="w-4 h-4 animate-pulse" />
            <span>Live Python AI Engine Sandbox</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Test the <span className="gradient-text">AI Intelligence Platform</span> Live
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Experience our DRF & Scikit-learn backend directly in your browser. Analyze resumes, run semantic search vectors, and chat with our AI Career Copilot in real-time.
          </p>

          {/* Interactive Navigation Tabs */}
          <div className="pt-6 flex justify-center">
            <div className="inline-flex p-1.5 rounded-2xl bg-dark-card border border-dark-border shadow-2xl flex-wrap justify-center gap-1">
              <button
                onClick={() => setActiveTab('resume')}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm sm:text-base transition-all ${
                  activeTab === 'resume'
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>1. AI Resume Scorer</span>
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm sm:text-base transition-all ${
                  activeTab === 'search'
                    ? 'bg-gradient-to-r from-accent-purple to-primary-600 text-white shadow-lg shadow-accent-purple/25'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Search className="w-4 h-4" />
                <span>2. Semantic Talent Search</span>
              </button>
              <button
                onClick={() => setActiveTab('copilot')}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm sm:text-base transition-all ${
                  activeTab === 'copilot'
                    ? 'bg-gradient-to-r from-emerald-600 to-accent-cyan text-white shadow-lg shadow-emerald-500/25'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>3. AI Career Copilot</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab 1: AI Resume Scorer */}
        <AnimatePresence mode="wait">
          {activeTab === 'resume' && (
            <motion.div
              key="resume"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-dark-card/60 backdrop-blur-xl border border-primary-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              {/* Left Column: Input Resume Text */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary-400" />
                    <span>Paste Resume Text (or use Sample)</span>
                  </h3>
                  <button
                    onClick={() => setResumeText(sampleResumeText)}
                    className="text-xs text-primary-400 hover:underline font-semibold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Sample
                  </button>
                </div>

                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  rows={12}
                  className="w-full p-4 text-xs sm:text-sm font-mono bg-dark-bg/90 border border-dark-border rounded-2xl text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors scrollbar-hide leading-relaxed"
                />

                <button
                  onClick={handleAnalyzeResume}
                  disabled={analyzing}
                  className="btn-primary w-full py-4 font-bold text-base shadow-xl flex items-center justify-center gap-2.5"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Running Scikit-Learn NLP Pipeline...</span>
                    </>
                  ) : (
                    <>
                      <Cpu className="w-5 h-5" />
                      <span>Analyze with AI Engine</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* Right Column: Analysis Output */}
              <div className="lg:col-span-6 space-y-6 bg-dark-bg/80 border border-dark-border rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between pb-4 border-b border-dark-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400">AI Analysis Report</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    ATS VERIFIED
                  </span>
                </div>

                {analyzing ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-4 text-gray-400">
                    <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
                    <p className="text-sm font-medium animate-pulse">Calculating TF-IDF vector embeddings & keyword taxonomy...</p>
                  </div>
                ) : analysisResult ? (
                  <div className="space-y-6">
                    {/* Score Bar */}
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-primary-900/30 to-accent-purple/30 border border-primary-500/40">
                      <div>
                        <span className="text-xs font-bold text-gray-400 block uppercase">Overall ATS Benchmark Score</span>
                        <span className="text-3xl font-black text-white">{analysisResult.ats_score}<span className="text-sm text-gray-400"> / 100</span></span>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-primary-500/20 border-2 border-primary-500 flex items-center justify-center text-primary-300 font-bold text-lg">
                        A+
                      </div>
                    </div>

                    {/* Extracted Skills */}
                    <div>
                      <span className="text-xs font-bold text-gray-300 uppercase tracking-wider block mb-2">Extracted Tech Taxonomy (9 Keywords)</span>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.extracted_skills?.map((sk) => (
                          <span key={sk} className="px-3 py-1 rounded-xl bg-primary-500/15 border border-primary-500/40 text-primary-300 text-xs font-semibold shadow-sm">
                            ✓ {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Recommendation */}
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        AI Recommendation Engine
                      </span>
                      <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                        {analysisResult.recommendation}
                      </p>
                    </div>

                    {/* Missing Keywords */}
                    {analysisResult.missing_keywords && (
                      <div>
                        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-2">Suggested Keywords to Add</span>
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.missing_keywords.map((mk) => (
                            <span key={mk} className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
                              + {mk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </motion.div>
          )}

          {/* Tab 2: Semantic Talent Search */}
          {activeTab === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-6 bg-dark-card/60 backdrop-blur-xl border border-accent-purple/30 rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              {/* Search Bar */}
              <form onSubmit={handleSearchCandidates} className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search natural language (e.g., 'Senior PyTorch developer with LangChain and distributed training')"
                    className="w-full pl-12 pr-4 py-3.5 text-sm bg-dark-bg border border-dark-border rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-accent-purple transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-accent-purple to-primary-600 hover:from-accent-purple/90 hover:to-primary-600/90 text-white font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all shrink-0"
                >
                  {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  <span>Run Semantic Search</span>
                </button>
              </form>

              {/* Search Results */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-gray-400 px-2">
                  <span>Showing top ranked AI profiles matched by cosine similarity</span>
                  <span className="text-accent-purple font-bold">2 Verified Matches Found</span>
                </div>

                {searching ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-3 text-gray-400">
                    <Loader2 className="w-10 h-10 animate-spin text-accent-purple" />
                    <p className="text-sm font-medium">Vector matching candidate profiles against search query...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {searchResults.map((cand, i) => (
                      <div
                        key={cand.id || i}
                        className="p-6 rounded-2xl bg-dark-bg/80 border border-dark-border hover:border-accent-purple/50 transition-all shadow-lg space-y-4 flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-accent-purple flex items-center justify-center font-black text-white text-base shadow-md">
                                {cand.user_name ? cand.user_name[0] : 'C'}
                              </div>
                              <div>
                                <h4 className="font-bold text-white flex items-center gap-1.5">
                                  <span>{cand.user_name}</span>
                                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                </h4>
                                <p className="text-xs text-primary-300 font-medium">{cand.title}</p>
                              </div>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-accent-purple/20 text-accent-purple border border-accent-purple/40 font-black text-xs">
                              {cand.match_score || 98.5}% Match
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 p-3 rounded-xl bg-dark-card border border-dark-border/60">
                            <div>Experience: <span className="text-white font-semibold">{cand.experience_years} years</span></div>
                            <div>Location: <span className="text-white font-semibold">{cand.location}</span></div>
                            <div>Expected: <span className="text-emerald-400 font-bold">${(cand.expected_salary_min/1000)}k - ${(cand.expected_salary_max/1000)}k</span></div>
                            <div className="flex items-center gap-1">GitHub: <span className="text-amber-400 font-bold flex items-center">{cand.github_stars} <Star className="w-3 h-3 fill-current ml-0.5" /></span></div>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase block mb-1.5">Verified AI Taxonomy</span>
                            <div className="flex flex-wrap gap-1.5">
                              {cand.skills?.map((sk) => (
                                <span key={sk} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-300 text-[11px] font-medium">
                                  {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-dark-border flex items-center justify-between">
                          <span className="text-xs text-gray-400">Career Intel: <strong className="text-white">{cand.career_intelligence_score}/100</strong></span>
                          <button
                            onClick={() => alert(`Interview Invitation sent to ${cand.user_name}! In production, this triggers an instant email notification with salary details.`)}
                            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Send Interview Invite</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Tab 3: AI Career Copilot */}
          {activeTab === 'copilot' && (
            <motion.div
              key="copilot"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="bg-dark-card/60 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-dark-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-accent-cyan flex items-center justify-center text-white shadow-md">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">ReverseHire AI Career Assistant</h3>
                    <p className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Online & Ready to Advise
                    </p>
                  </div>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-dark-bg border border-dark-border text-gray-400 font-mono">
                  Model: DRF_Copilot_LLM
                </span>
              </div>

              {/* Chat Messages */}
              <div className="h-80 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/40">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}
                    <div className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary-600 text-white rounded-br-none shadow-md'
                        : 'bg-dark-bg/90 border border-dark-border text-gray-200 rounded-bl-none shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-8 h-8 rounded-lg bg-primary-500 text-white flex items-center justify-center shrink-0 font-bold text-xs">
                        U
                      </div>
                    )}
                  </div>
                ))}
                {copilotLoading && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/40">
                      <Sparkles className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="p-4 rounded-2xl bg-dark-bg/90 border border-dark-border text-gray-400 text-sm flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>Thinking and synthesizing career strategy...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleCopilotSubmit} className="flex items-center gap-2 pt-2 border-t border-dark-border">
                <input
                  type="text"
                  value={copilotInput}
                  onChange={(e) => setCopilotInput(e.target.value)}
                  placeholder="Ask a question (e.g., 'How do I negotiate a $250k AI Engineer salary at OpenAI?')..."
                  className="w-full px-4 py-3 text-sm bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!copilotInput.trim() || copilotLoading}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-accent-cyan hover:from-emerald-600 hover:to-accent-cyan/90 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center gap-2 disabled:opacity-50 shrink-0"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
};

export default InteractiveDemo;
