import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import { MessageSquare, Send, User, Sparkles } from 'lucide-react';
import { copilotService } from '../services/api';

export default function CareerCopilotPage() {
  const [messages, setMessages] = useState([
    { id: 1, role: 'ai', text: 'Hello! I am your AI Career Copilot. I can help you with resume optimization, interview prep, salary negotiation, and career strategy. How can I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text = input) => {
    if (!text.trim()) return;
    
    const userMsg = { id: Date.now(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await copilotService.chat(text);
      // Backend returns {reply: "..."} or {data: {reply: "..."}} depending on parsing
      const replyText = res.data?.reply || res.data?.answer || res.data?.response || res.data?.message || "I'm processing your request. Please try again in a moment.";
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: replyText };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error('Copilot error:', e);
      const errMsg = e.response?.status === 403 
        ? "Please complete your profile first to use the AI Copilot."
        : "Sorry, the AI model is busy right now. Make sure Ollama is running with: ollama run gemma3:1b";
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: errMsg }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "How can I transition to an AI Engineering role?",
    "What salary should I ask for a Senior React Developer?",
    "Review my latest skills and suggest gaps."
  ];

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] max-w-4xl mx-auto flex flex-col glass-panel overflow-hidden">
        
        <div className="p-4 border-b border-dark-border bg-dark-card/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Career Copilot</h2>
            <p className="text-xs text-emerald-400 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> Online</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map(msg => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              key={msg.id} 
              className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-dark-border' : 'bg-primary-500/20 text-primary-400'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-gray-300" /> : <Sparkles className="w-4 h-4" />}
              </div>
              <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-dark-card border border-dark-border text-gray-200 rounded-tl-sm'}`}>
                {msg.text}
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex gap-4 max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-dark-card border border-dark-border text-gray-200 rounded-tl-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce delay-100"></span>
                <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-dark-border bg-dark-bg">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestions.map((sug, i) => (
                <button key={i} onClick={() => handleSend(sug)} className="px-3 py-1.5 text-xs font-medium rounded-full bg-dark-card border border-dark-border text-gray-400 hover:text-white hover:border-primary-500 transition-colors">
                  {sug}
                </button>
              ))}
            </div>
          )}
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything about your career..."
              className="w-full input-field pr-12 rounded-full"
            />
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="absolute right-2 p-2 bg-primary-500 rounded-full text-white hover:bg-primary-600 disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
