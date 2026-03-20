import { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../api/client';
import { MessageSquare, X, Send, Bot, User, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './Chatbot.css'; // We'll write this next

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: "Hi! I'm your Hindsight PM Assistant. Ask me for project suggestions, risk analysis, or where to buy resources like servers and UI templates!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await sendChatMessage(userMsg);
      setMessages(prev => [...prev, { role: 'bot', content: res.reply }]);
    } catch (err) {
      setMessages(prev => [
        ...prev, 
        { role: 'bot', content: "⚠️ Sorry, I couldn't process that. Is the backend running with a valid Gemini API key?" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button className="chat-fab" onClick={() => setIsOpen(true)}>
          <MessageSquare size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-title">
              <Zap size={20} className="text-secondary" />
              <span>Project Assistant</span>
            </div>
            <button className="chat-close" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble-container ${msg.role === 'user' ? 'user' : 'bot'}`}>
                {msg.role === 'bot' && (
                  <div className="chat-avatar bot"><Bot size={16} /></div>
                )}
                <div className={`chat-bubble ${msg.role}`}>
                  {msg.role === 'bot' ? (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="chat-avatar user"><User size={16} /></div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="chat-bubble-container bot">
                <div className="chat-avatar bot"><Bot size={16} /></div>
                <div className="chat-bubble bot typing">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for suggestions or resources..."
              className="chat-input"
            />
            <button type="submit" disabled={!input.trim() || isLoading} className="chat-send">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
