import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import DashboardLayout from '../components/DashboardLayout';
import RecruiterLayout from '../components/RecruiterLayout';
import { useAuth } from '../context/AuthContext';
import { Send, User, MessageSquare } from 'lucide-react';
import api from '../services/api';

const SOCKET_SERVER_URL = 'http://localhost:5001';

export default function Messages() {
  const { user, profile } = useAuth();
  const location = useLocation();
  const [socket, setSocket] = useState(null);
  
  const [invitations, setInvitations] = useState([]);
  const [activeRoom, setActiveRoom] = useState(location.state?.roomId || null);
  const [messages, setMessages] = useState({});
  const [newMessage, setNewMessage] = useState('');
  
  const isRecruiter = user?.role === 'recruiter';
  const Layout = isRecruiter ? RecruiterLayout : DashboardLayout;
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Connect to Socket
    const newSocket = io(SOCKET_SERVER_URL);
    setSocket(newSocket);

    // Fetch accepted invitations to use as chat rooms
    api.get('/invitations/')
      .then(res => {
        const invitationsData = res.data.results || res.data || [];
        const accepted = invitationsData.filter(inv => inv.status === 'Accepted' || inv.status === 'accepted');
        setInvitations(accepted);
        if (accepted.length > 0 && !activeRoom) {
          setActiveRoom(accepted[0].id);
        }
      })
      .catch(err => console.error("Failed to load chat rooms", err));

    return () => newSocket.close();
  }, [user]);

  useEffect(() => {
    if (socket && activeRoom) {
      socket.emit('join-room', activeRoom);
      
      const handleReceive = (data) => {
        setMessages(prev => ({
          ...prev,
          [activeRoom]: [...(prev[activeRoom] || []), data]
        }));
      };

      socket.on('receive-message', handleReceive);
      
      return () => {
        socket.off('receive-message', handleReceive);
      };
    }
  }, [socket, activeRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeRoom]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !activeRoom) return;

    const messageData = {
      roomId: activeRoom,
      senderId: user.id,
      text: newMessage,
      timestamp: new Date().toISOString()
    };

    socket.emit('send-message', messageData);
    
    // Add to local state
    setMessages(prev => ({
      ...prev,
      [activeRoom]: [...(prev[activeRoom] || []), messageData]
    }));
    
    setNewMessage('');
  };

  const getChatName = (inv) => {
    if (!inv) return 'Unknown';
    if (isRecruiter) {
      const cand = inv.candidate_details;
      if (!cand) return 'Unknown Candidate';
      return `${cand.first_name || ''} ${cand.last_name || ''}`.trim() || 'Unknown Candidate';
    } else {
      const comp = inv.recruiter_details?.company_details;
      return comp ? comp.name : 'Recruiter';
    }
  };

  return (
    <Layout>
      <div className="flex h-[calc(100vh-8rem)] bg-dark-card border border-dark-border rounded-xl overflow-hidden">
        
        {/* Sidebar */}
        <div className="w-1/3 border-r border-dark-border bg-dark-bg flex flex-col">
          <div className="p-4 border-b border-dark-border">
            <h2 className="text-xl font-bold text-white">Messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {invitations.length === 0 ? (
              <p className="p-4 text-gray-500 text-sm text-center mt-4">No active chats.</p>
            ) : (
              invitations.map(inv => (
                <button
                  key={inv.id}
                  onClick={() => setActiveRoom(inv.id)}
                  className={`w-full p-4 flex items-center gap-3 border-b border-dark-border transition-colors text-left
                    ${activeRoom === inv.id ? 'bg-primary-500/10 border-l-4 border-l-primary-500' : 'hover:bg-dark-hover border-l-4 border-l-transparent'}`}
                >
                  <div className="w-10 h-10 rounded-full bg-dark-card flex items-center justify-center font-bold text-gray-400 border border-dark-border shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <p className={`font-semibold truncate ${activeRoom === inv.id ? 'text-white' : 'text-gray-300'}`}>
                      {getChatName(inv)}
                    </p>
                    <p className="text-xs text-gray-500 truncate">Interview Discussion</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-dark-card">
          {activeRoom ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-dark-border flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-dark-bg flex items-center justify-center font-bold text-primary-400 border border-dark-border">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white">
                    {getChatName(invitations.find(i => i.id === activeRoom) || {})}
                  </h3>
                  <p className="text-xs text-green-500 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span> Online
                  </p>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {(messages[activeRoom] || []).map((msg, idx) => {
                  const isMine = msg.senderId === user.id;
                  return (
                    <div key={idx} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMine ? 'bg-primary-600 text-white rounded-br-none' : 'bg-dark-bg border border-dark-border text-gray-200 rounded-bl-none'}`}>
                        <p className="text-sm">{msg.text}</p>
                        <span className={`text-[10px] mt-1 block ${isMine ? 'text-primary-200' : 'text-gray-500'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-dark-border bg-dark-bg">
                <form onSubmit={sendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 bg-dark-card border border-dark-border rounded-xl px-4 py-2 text-white focus:outline-none focus:border-primary-500 transition-colors"
                  />
                  <button 
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 w-11 h-11 rounded-xl flex items-center justify-center transition-colors shadow-lg"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 flex-col">
              <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
              <p>Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
