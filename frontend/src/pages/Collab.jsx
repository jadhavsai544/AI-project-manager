import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, UploadCloud, MessageCircle, FileText, Download, Mic, Paperclip, CheckCheck } from 'lucide-react';
import Avatar from '../components/Avatar';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

// Mock initial data for MVP
const INITIAL_MESSAGES = [
  { id: 1, sender: 'System', role: 'admin', text: 'Welcome to the Team Collaboration Hub! 🚀', time: new Date(Date.now() - 3600000) },
  { id: 2, sender: 'Priya Nair', role: 'Frontend Developer', text: 'I just uploaded the new design specs for the dashboard.', time: new Date(Date.now() - 1800000) },
  { id: 3, sender: 'Arjun Sharma', role: 'Backend Developer', text: 'Got it. I will review the API requirements today.', time: new Date(Date.now() - 900000) },
];

const INITIAL_FILES = [
  { id: 1, name: 'dashboard-v2-specs.pdf', size: '2.4 MB', uploader: 'Priya Nair', uploadedAt: new Date(Date.now() - 1850000) },
  { id: 2, name: 'api-endpoints-draft.json', size: '14 KB', uploader: 'Arjun Sharma', uploadedAt: new Date(Date.now() - 86400000) },
  { id: 3, name: 'q3-marketing-assets.zip', size: '145 MB', uploader: 'System', uploadedAt: new Date(Date.now() - 86400000 * 3) },
];

export default function Collab() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: 'You',
      role: 'Student PM',
      text: input.trim(),
      time: new Date()
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput('');

    // Simulate another team member replying
    if (input.toLowerCase().includes('help')) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'Rohan Mehta',
          role: 'Full Stack Developer',
          text: 'I can help with that! Let me check the tasks.',
          time: new Date()
        }]);
      }, 1500);
    }
  };

  const handleVoiceNote = () => {
    if (isRecording) {
      setIsRecording(false);
      toast.success('Voice note sent!');
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'You',
        role: 'Student PM',
        text: '🎤 Voice Note (0:04)',
        time: new Date(),
        isAudio: true
      }]);
    } else {
      setIsRecording(true);
      toast('Recording started... Click again to stop.', { icon: '🎙️' });
    }
  };

  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setFiles([{
          id: Date.now(),
          name: file.name,
          size: (file.size / 1024).toFixed(1) + ' KB',
          uploader: 'You',
          uploadedAt: new Date()
        }, ...files]);
        
        // Auto-post file to chat
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'You',
          role: 'Student PM',
          text: `📁 Uploaded a file: ${file.name}`,
          time: new Date()
        }]);
        toast.success('File uploaded successfully!');
      }
    };
    input.click();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
      style={{ height: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column' }}
    >
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-title"><MessageCircle size={24} style={{ display: 'inline', marginRight: 8, color: '#3b82f6' }} /> Collaboration Hub</h1>
          <p className="page-subtitle">Real-time team chat and shared project files.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* CHAT PANE */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
            <span>Team Chat #general</span>
            <span style={{ fontSize: 12, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}/> 3 Online</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {messages.map(msg => {
              const isMe = msg.sender === 'You';
              return (
                <div key={msg.id} style={{ display: 'flex', gap: 12, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                  {!isMe && <Avatar name={msg.sender} size="md" />}
                  
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
                    {!isMe && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{msg.sender}</span> • {msg.role}
                      </div>
                    )}
                    
                    <div style={{ 
                      background: isMe ? 'var(--brand)' : 'var(--bg-elevated)',
                      color: isMe ? '#fff' : 'var(--text-primary)',
                      padding: '10px 16px',
                      borderRadius: 16,
                      borderTopLeftRadius: isMe ? 16 : 4,
                      borderTopRightRadius: isMe ? 4 : 16,
                      fontSize: 14,
                      lineHeight: 1.5,
                      border: isMe ? 'none' : '1px solid var(--border)'
                    }}>
                      {msg.isAudio ? (
                         <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                           <button style={{ background: 'white', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)', cursor: 'pointer' }}>▶</button>
                           {msg.text}
                         </div>
                      ) : msg.text}
                    </div>
                    
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {format(msg.time, 'h:mm a')}
                      {isMe && <CheckCheck size={12} color="#10b981" />}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: 16, borderTop: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="button" onClick={handleFileUpload} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', width: 44, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
                <Paperclip size={18} />
              </button>
              
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type a message to the team..."
                style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '12px 16px', borderRadius: 24, outline: 'none', color: 'white', fontSize: 14 }}
              />

              <button type="button" onClick={handleVoiceNote} style={{ background: isRecording ? '#ef4444' : 'var(--bg-elevated)', border: '1px solid var(--border)', color: isRecording ? 'white' : 'var(--text-primary)', width: 44, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
                <Mic size={18} className={isRecording ? 'animate-pulse' : ''} />
              </button>

              <button type="submit" disabled={!input.trim()} style={{ background: input.trim() ? 'var(--brand)' : 'var(--bg-elevated)', border: 'none', color: input.trim() ? 'white' : 'var(--text-muted)', width: 44, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() ? 'pointer' : 'default', transition: 'all 0.2s' }}>
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

        {/* FILES PANE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={18} color="#ec4899" /> Shared Files
              </div>
              <button className="badge" onClick={handleFileUpload} style={{ cursor: 'pointer', background: 'var(--brand)', color: 'white', border: 'none', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px' }}>
                <UploadCloud size={14} /> Upload
              </button>
            </div>

            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
              {files.map(f => (
                <div key={f.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 12, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)', transition: 'background 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background='var(--bg-elevated)'} onMouseLeave={e => e.currentTarget.style.background='var(--bg-surface)'}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(236, 72, 153, 0.1)', color: '#ec4899', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FileText size={18} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'flex', gap: 8 }}>
                      <span>{f.size}</span> • <span>{f.uploader}</span>
                    </div>
                  </div>
                  <button style={{ background: 'none', border: 'none', color: 'var(--brand)', cursor: 'pointer', padding: 4 }}>
                    <Download size={16} />
                  </button>
                </div>
              ))}
              
              {files.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 20px', fontSize: 13 }}>
                  No files shared yet. Be the first to upload!
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
