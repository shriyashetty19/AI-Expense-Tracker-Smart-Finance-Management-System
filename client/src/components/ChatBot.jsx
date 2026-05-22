import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, User, Bot, Sparkles, TrendingUp, Lightbulb } from 'lucide-react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([
    { role: 'assistant', text: "Hello! I'm your AI Financial Assistant. Ask me about your budget, total spent, or ask for a saving tip!" }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMsg = { role: 'user', text: message };
    setChat(prev => [...prev, userMsg]);
    setMessage('');
    setLoading(true);

    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    try {
      const response = await axios.post('http://localhost:5005/api/chat', { 
        message: userMsg.text, 
        month: currentMonth 
      });
      setChat(prev => [...prev, { role: 'assistant', text: response.data.reply }]);
    } catch (error) {
      console.error(error);
      setChat(prev => [...prev, { role: 'assistant', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: 'Fiscal Status', icon: <TrendingUp className="w-3 h-3" /> },
    { label: 'Aggregate Spend', icon: <User className="w-3 h-3" /> },
    { label: 'Sequence Analysis', icon: <Sparkles className="w-3 h-3" /> },
    { label: 'Growth Vector', icon: <Lightbulb className="w-3 h-3" /> }
  ];

  const handleQuickAction = (label) => {
    setMessage(label);
  };

  return (
    <div className="fixed bottom-24 right-6 z-[300] md:bottom-8">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.99, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.99, y: 15 }}
            className="w-80 md:w-96 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)] shadow-2xl flex flex-col mb-6 overflow-hidden h-[550px]"
          >
            {/* Header */}
            <div className="bg-[var(--bg-card)] p-6 flex justify-between items-center border-b border-[var(--border-color)]">
              <div className="flex items-center space-x-3">
                <div className="w-1.5 h-1.5 bg-[var(--accent-primary)] rounded-full animate-pulse" />
                <span className="font-semibold text-[var(--text-primary)] tracking-tight">VaultAI Assistant</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[var(--bg-card)] custom-scrollbar">
              {chat.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-2 px-1">
                       <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] opacity-60">
                          {msg.role === 'user' ? 'Operator' : 'Assistant'}
                       </span>
                    </div>
                    <div className={`p-4 text-[13px] leading-relaxed font-medium rounded-2xl border transition-all ${
                      msg.role === 'user' 
                        ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)] shadow-lg' 
                        : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-color)]'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                   <div className="flex flex-col items-start max-w-[85%]">
                    <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mb-2 px-1 opacity-60">Assistant</span>
                    <div className="bg-[var(--bg-primary)] p-5 rounded-2xl border border-[var(--border-color)] flex space-x-2">
                      <div className="w-1.5 h-1.5 bg-[var(--accent-primary)]/40 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-[var(--accent-primary)]/40 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1.5 h-1.5 bg-[var(--accent-primary)]/40 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] overflow-x-auto no-scrollbar">
              <div className="flex space-x-3 w-max">
                {quickActions.map((action, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleQuickAction(action.label)}
                    className="flex items-center space-x-2 text-[10px] px-4 py-2 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-full text-[var(--text-secondary)] font-bold uppercase tracking-widest hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-all whitespace-nowrap shadow-sm"
                  >
                    {action.icon}
                    <span>{action.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex space-x-3 items-center">
              <input 
                type="text" 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Initialize query..."
                className="flex-1 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3.5 text-[13px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] transition-all placeholder:opacity-40"
              />
              <button 
                type="submit"
                disabled={!message.trim() || loading}
                className="bg-[var(--text-primary)] text-[var(--bg-primary)] w-11 h-11 rounded-xl disabled:opacity-50 transition-all hover:opacity-90 flex items-center justify-center shrink-0 shadow-lg"
              >
                <Send size={18} strokeWidth={2} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shadow-2xl relative z-50 transition-all border border-[var(--border-color)] ${
          isOpen ? 'bg-[var(--bg-card)] text-[var(--text-primary)]' : 'bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]'
        }`}
      >
        {isOpen ? <X size={26} strokeWidth={1.5} /> : <MessageCircle size={26} strokeWidth={1.5} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-[var(--accent-primary)] text-white rounded-full border-2 border-[var(--bg-primary)] flex items-center justify-center text-[10px] font-bold shadow-md">1</span>
        )}
      </motion.button>
    </div>
  );
};

export default ChatBot;
