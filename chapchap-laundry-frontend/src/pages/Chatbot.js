import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Chatbot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! How can I help you with your laundry today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderFlow, setOrderFlow] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setError('');
    const userMsg = { from: 'user', text: input };
    setMessages(msgs => [...msgs, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/chatbot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, userId: user ? user.id : undefined })
      });
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      setMessages(msgs => [...msgs, { from: 'bot', text: data.reply }]);
      // Detect if we are in order flow (by bot prompt)
      if (data.reply && (
        data.reply.includes('What laundry service') ||
        data.reply.includes('What type of items') ||
        data.reply.includes('What date') ||
        data.reply.includes('What time') ||
        data.reply.includes('Where should we pick up')
      )) {
        setOrderFlow(true);
      } else if (data.reply && data.reply.toLowerCase().includes('pickup has been scheduled')) {
        setOrderFlow(false);
      }
    } catch (err) {
      setMessages(msgs => [...msgs, { from: 'bot', text: 'Sorry, I could not reach the chatbot.' }]);
      setError('Network error: Could not reach the chatbot.');
    }
    setLoading(false);
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div style={{ maxWidth: window.innerWidth < 600 ? '100%' : 400, margin: window.innerWidth < 600 ? '16px auto' : '40px auto', border: '1px solid #eee', borderRadius: 8, padding: window.innerWidth < 600 ? 12 : 24, background: '#fafcff', fontSize: window.innerWidth < 600 ? 14 : 16 }}>
      <div style={{ minHeight: 200, marginBottom: 16 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.from === 'user' ? 'right' : 'left', margin: '8px 0' }}>
            <span style={{
              display: 'inline-block',
              background: msg.from === 'user' ? '#1890ff' : '#e6f7ff',
              color: msg.from === 'user' ? '#fff' : '#333',
              borderRadius: 16,
              padding: '8px 16px',
              maxWidth: '80%',
              wordBreak: 'break-word'
            }}>{msg.text}</span>
          </div>
        ))}
        {orderFlow && <div style={{ color: '#faad14', fontStyle: 'italic', marginTop: 8 }}>Scheduling a pickup...</div>}
        {loading && <div style={{ color: '#aaa', fontStyle: 'italic' }}>Bot is typing...</div>}
        {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
      </div>
      <div style={{ display: 'flex' }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={orderFlow ? 'Answer the bot...' : 'Type your message...'}
          style={{ flex: 1, padding: 8, borderRadius: 16, border: '1px solid #ddd', marginRight: 8 }}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()} style={{ borderRadius: 16, padding: '8px 16px', background: '#1890ff', color: '#fff', border: 'none' }}>
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
