import { useState, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { createTask } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function VoiceCommander() {
  const [listening, setListening] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (listening) {
        toast.error("Speech Recognition is not supported in your browser.");
        setListening(false);
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = async (event) => {
      const command = event.results[0][0].transcript.toLowerCase();
      toast(`Heard: "${command}"`, { icon: '👂' });

      if (command.includes('create task') || command.includes('new task')) {
        let title = command.split('task')[1]?.trim() || 'New Voice Task';
        if (!title) title = 'New Voice Task';
        try {
          await createTask({ title, status: 'todo', estimatedHours: 4, category: 'research', project: 'Main Project' });
          toast.success(`Task created: "${title}"! Check Kanban board.`);
        } catch(e) {
          toast.error("Failed to create voice task.");
        }
      } else if (command.includes('show my tasks') || command.includes('my tasks') || command.includes('board')) {
        navigate('/board');
      } else if (command.includes('dashboard') || command.includes('home')) {
        navigate('/');
      } else if (command.includes('chat') || command.includes('collaborate') || command.includes('hub')) {
        navigate('/collab');
      } else if (command.includes('team') || command.includes('performance')) {
        navigate('/team');
      } else if (command.includes('calendar')) {
        navigate('/calendar');
      } else {
        toast("Command not recognized: " + command);
      }
      setListening(false);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    if (listening) {
      recognition.start();
    }

    return () => {
      try { recognition.stop(); } catch(e){}
    };
  }, [listening, navigate]);

  return (
    <button
      onClick={() => setListening(!listening)}
      style={{
        position: 'fixed', bottom: 24, left: 24, zIndex: 9999,
        width: 56, height: 56, borderRadius: '50%', border: 'none',
        background: listening ? '#ef4444' : 'var(--bg-card)',
        color: listening ? '#fff' : 'var(--brand)',
        boxShadow: listening ? '0 0 0 6px rgba(239, 68, 68, 0.2)' : '0 4px 12px rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', transition: 'all 0.2s',
      }}
      title="Voice Commands (try 'Create task...')"
    >
      {listening ? <MicOff size={24} /> : <Mic size={24} />}
    </button>
  );
}
