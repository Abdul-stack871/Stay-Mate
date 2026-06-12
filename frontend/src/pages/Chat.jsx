import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Send, MessageSquare, AlertCircle, ArrowLeft } from 'lucide-react';
import { chatAPI, propertiesAPI } from '../services/api';

export default function Chat() {
  const [contacts, setContacts] = useState([]);
  const [activePartner, setActivePartner] = useState(null); // User object
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState('');
  
  const routeLocation = useLocation();
  const navigate = useNavigate();
  const pollTimer = useRef(null);
  const bottomRef = useRef(null);

  const currentUserId = parseInt(localStorage.getItem('userId'));

  // Parse partnerId from query params
  useEffect(() => {
    fetchContactsAndSetupPartner();
    
    return () => {
      stopPolling();
    };
  }, [routeLocation.search]);

  // Scroll message thread to bottom on update
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchContactsAndSetupPartner = async () => {
    try {
      const contactsRes = await chatAPI.getContacts();
      const contactList = contactsRes.data;
      setContacts(contactList);

      const params = new URLSearchParams(routeLocation.search);
      const queryPartnerId = params.get('partnerId');

      if (queryPartnerId) {
        const partnerIdInt = parseInt(queryPartnerId);
        
        // Find if partner is in contacts
        let existingPartner = contactList.find(c => c.id === partnerIdInt);
        
        if (existingPartner) {
          selectPartner(existingPartner);
        } else {
          // If not in contacts, fetch details from properties owner list or direct call
          // For simplicity, fetch partner profile from search or mock profile
          const customPartner = {
            id: partnerIdInt,
            name: "Host / Roommate Connection",
            email: "",
            role: "OWNER"
          };
          
          // Add temporary contact
          setContacts(prev => [customPartner, ...prev]);
          selectPartner(customPartner);
        }
      } else if (contactList.length > 0) {
        // Auto select first contact if none passed
        selectPartner(contactList[0]);
      }
    } catch (err) {
      console.error("Error setting up chat", err);
    }
  };

  const selectPartner = (partner) => {
    setActivePartner(partner);
    setMessages([]);
    stopPolling();
    loadConversationHistory(partner.id);
    startPolling(partner.id);
  };

  const loadConversationHistory = async (partnerId) => {
    try {
      const res = await chatAPI.getHistory(partnerId);
      setMessages(res.data);
    } catch (err) {
      console.error("Error fetching messages", err);
    }
  };

  const startPolling = (partnerId) => {
    pollTimer.current = setInterval(() => {
      loadConversationHistory(partnerId);
    }, 3000); // Poll every 3 seconds
  };

  const stopPolling = () => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim() || !activePartner) return;

    const body = {
      receiverId: activePartner.id,
      message: msgText
    };

    try {
      const res = await chatAPI.sendMessage(body);
      setMessages(prev => [...prev, res.data]);
      setMsgText('');
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  return (
    <div className="page-enter flex h-[calc(100vh-4rem)] overflow-hidden">
      
      {/* COLUMN 1: Contacts list */}
      <aside className={`w-full md:w-[350px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col shrink-0 ${
        activePartner && window.innerWidth < 768 ? 'hidden' : 'flex'
      }`}>
        <div className="p-4 border-b border-slate-100 dark:border-slate-850">
          <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
            <span>💬</span> Conversations
          </h2>
        </div>

        <div className="flex-grow overflow-y-auto p-2 space-y-1">
          {contacts.length > 0 ? (
            contacts.map(c => (
              <div
                key={c.id}
                onClick={() => selectPartner(c)}
                className={`p-3.5 rounded-xl cursor-pointer flex items-center justify-between transition-colors ${
                  activePartner?.id === c.id
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold">
                    {c.name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs truncate">{c.name}</h4>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wide font-bold">{c.role}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              <MessageSquare className="mx-auto opacity-30 mb-2" size={24} />
              <p>No chat history discovered. Reach owners or roommates to spark dialogues!</p>
            </div>
          )}
        </div>
      </aside>

      {/* COLUMN 2: Message dialogues */}
      <section className={`flex-grow h-full bg-slate-50 dark:bg-slate-950 flex flex-col justify-between ${
        !activePartner && window.innerWidth < 768 ? 'hidden' : 'flex'
      }`}>
        {activePartner ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3">
              <button
                onClick={() => navigate('/chat')} // Back to contact list on mobile
                className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <ArrowLeft size={16} />
              </button>

              <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-sm text-slate-700 dark:text-slate-300">
                {activePartner.name?.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{activePartner.name}</h3>
                <span className="text-[9px] uppercase tracking-wide text-slate-400 font-bold">{activePartner.role}</span>
              </div>
            </div>

            {/* Conversation Messages */}
            <div className="flex-grow p-4 overflow-y-auto space-y-3 text-xs leading-relaxed">
              {messages.map((msg) => {
                const isMine = msg.sender?.id === currentUserId;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`p-3.5 rounded-2xl max-w-[75%] whitespace-pre-line ${
                      isMine
                        ? 'bg-primary-600 text-white rounded-br-none'
                        : 'bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm'
                    }`}>
                      <p>{msg.message}</p>
                      <span className={`block text-[8px] mt-1 text-right ${isMine ? 'text-primary-100' : 'text-slate-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
              <input
                type="text"
                placeholder="Type your message here..."
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                className="flex-grow px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none dark:text-white"
              />
              <button
                type="submit"
                className="px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all flex items-center justify-center"
              >
                <Send size={14} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-slate-400">
            <MessageSquare size={48} className="opacity-25 mb-4" />
            <h3 className="font-bold text-sm">No Active Conversation</h3>
            <p className="text-xs mt-1 text-slate-500">Select a chat partner from the sidebar to view dialogue threads.</p>
          </div>
        )}
      </section>

    </div>
  );
}
