import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Send, Sparkles, Bot, User, Trash2 } from 'lucide-react';

const AIAssistant = () => {
  const { token, API_URL } = useAuth();
  
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I am your **AI Accountant & CFO**. I've scanned your financial ledger and outstanding customer invoices.\n\nYou can ask me questions about your ledger statistics, outstanding invoices, category expenditures, or request savings optimization tips! Try asking: *'What is my total expenses?'*",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      // Package conversation history (excluding welcome message)
      const history = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          sender: m.sender,
          text: m.text
        }));

      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMessage.text,
          history
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'ai',
          text: data.reply,
          timestamp: new Date()
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'ai',
          text: "⚠️ I encountered an error communicating with the financial models. Please try again.",
          timestamp: new Date()
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        sender: 'ai',
        text: "⚠️ Connection error. Please check your backend server status.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm('Clear chat history?')) {
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: "Conversation cleared. I am ready to review your ledger again! What would you like to know?",
          timestamp: new Date()
        }
      ]);
    }
  };

  const parseMarkdown = (text) => {
    // Basic markdown helper for bold and bullets
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      let formatted = line;
      
      // Parse bold elements (e.g. **bold**)
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(formatted)) !== null) {
        if (match.index > lastIndex) {
          parts.push(formatted.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} style={{ color: '#fff', fontWeight: 600 }}>{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < formatted.length) {
        parts.push(formatted.substring(lastIndex));
      }

      const content = parts.length > 0 ? parts : formatted;

      // Handle bullet lists
      if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
        const bulletText = line.trim().substring(1).trim();
        return (
          <li key={lineIdx} style={{ marginLeft: '16px', marginBottom: '4px', listStyleType: 'disc' }}>
            {parts.length > 0 ? parts : bulletText}
          </li>
        );
      }

      return (
        <p key={lineIdx} style={{ marginBottom: lineIdx < lines.length - 1 ? '8px' : 0, minHeight: line.trim() === '' ? '8px' : 'unset' }}>
          {content}
        </p>
      );
    });
  };

  return (
    <div className="layout-wrapper">
      <Sidebar />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Navbar />
        
        <main 
          className="main-content animate-fade-in" 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            height: 'calc(100vh - 80px)', /* Viewport minus Navbar height */
            paddingBottom: '20px'
          }}
        >
          {/* Header */}
          <div className="page-header" style={{ marginBottom: '16px', flexShrink: 0 }}>
            <div>
              <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={24} style={{ color: 'hsl(var(--ai))' }} />
                AI Accountant Assistant
              </h1>
              <p className="page-subtitle">Chat with your automated CFO to analyze cash ledger and collections</p>
            </div>
            
            <button 
              onClick={clearChat}
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '0.8rem', color: 'hsl(var(--expense))' }}
              title="Clear chat history"
            >
              <Trash2 size={12} />
              Clear Chat
            </button>
          </div>

          {/* Chat Conversation Body */}
          <div 
            className="glass-panel" 
            style={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column', 
              overflow: 'hidden',
              marginBottom: '16px'
            }}
          >
            {/* Messages Area */}
            <div 
              style={{ 
                flex: 1, 
                overflowY: 'auto', 
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}
            >
              {messages.map((m) => {
                const isAi = m.sender === 'ai';
                return (
                  <div 
                    key={m.id}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignSelf: isAi ? 'flex-start' : 'flex-end',
                      maxWidth: '80%',
                      flexDirection: isAi ? 'row' : 'row-reverse'
                    }}
                  >
                    {/* Avatar */}
                    <div 
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: isAi ? 'linear-gradient(135deg, hsl(var(--ai)), hsl(var(--primary)))' : 'rgba(255, 255, 255, 0.05)',
                        border: `1px solid ${isAi ? 'transparent' : 'rgba(255,255,255,0.1)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        flexShrink: 0
                      }}
                    >
                      {isAi ? <Bot size={16} /> : <User size={16} />}
                    </div>

                    {/* Balloon */}
                    <div
                      style={{
                        background: isAi ? 'rgba(255, 255, 255, 0.02)' : 'hsla(var(--primary), 0.15)',
                        border: `1px solid ${isAi ? 'rgba(255, 255, 255, 0.06)' : 'hsla(var(--primary), 0.25)'}`,
                        padding: '12px 18px',
                        borderRadius: isAi ? '0px 14px 14px 14px' : '14px 0px 14px 14px',
                        color: 'hsl(var(--text-primary))',
                        fontSize: '0.9rem',
                        lineHeight: 1.5
                      }}
                    >
                      {parseMarkdown(m.text)}
                    </div>
                  </div>
                );
              })}

              {/* AI Typing Loader */}
              {loading && (
                <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--ai)), hsl(var(--primary)))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                    <Bot size={16} />
                  </div>
                  <div className="typing-bubble">
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Submission Footer Form */}
            <form 
              onSubmit={handleSend}
              style={{ 
                padding: '16px', 
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                display: 'flex',
                gap: '12px',
                background: 'rgba(13, 17, 23, 0.2)'
              }}
            >
              <input
                type="text"
                placeholder="Ask your AI Accountant (e.g. 'How much is my outstanding receivables?')"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="glass-input"
                style={{ flex: 1 }}
                disabled={loading}
                required
              />
              <button 
                type="submit" 
                className="btn btn-ai"
                style={{ padding: '0 20px' }}
                disabled={loading || !inputText.trim()}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </main>
      </div>

      <style>{`
        /* Typing animation bubble style */
        .typing-bubble {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          padding: 12px 18px;
          border-radius: 0px 14px 14px 14px;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .typing-bubble .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: hsl(var(--text-muted));
          display: inline-block;
          animation: bounce 1.4s infinite ease-in-out both;
        }

        .typing-bubble .dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-bubble .dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }
      `}</style>
    </div>
  );
};

export default AIAssistant;
