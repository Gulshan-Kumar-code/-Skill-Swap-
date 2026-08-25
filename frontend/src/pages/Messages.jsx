import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Messages({ selectedUserId, setSelectedUserId, setPage }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [manualUserId, setManualUserId] = useState(selectedUserId || '');
  const [error, setError] = useState('');

  async function loadConversations() {
    try {
      setConversations(await api('/messages/conversations'));
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadMessages(id = selectedUserId) {
    if (!id) return;
    try {
      setMessages(await api(`/messages/${id}`));
      setSelectedUserId(Number(id));
      setManualUserId(Number(id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    const receiverId = Number(selectedUserId || manualUserId);
    if (!receiverId) return setError('Select a user or enter a user ID.');
    try {
      await api('/messages', { method: 'POST', body: { receiverId, body } });
      setBody('');
      loadMessages(receiverId);
      loadConversations();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => { if (selectedUserId) loadMessages(selectedUserId); }, [selectedUserId]);

  return (
    <main className="page">
      <section className="page-head">
        <span className="eyebrow">Messages</span>
        <h1>Chat inside the platform</h1>
        <p>Discuss task details, time, location, and what each person will swap.</p>
      </section>

      {error && <p className="error">{error}</p>}
      <section className="message-layout">
        <aside className="card conversation-list">
          <h2>Conversations</h2>
          {conversations.length ? conversations.map((item) => (
            <button key={item.id} className={Number(selectedUserId) === item.partner_id ? 'conversation active' : 'conversation'} onClick={() => loadMessages(item.partner_id)}>
              <strong>{item.partner_name}</strong>
              <span>{item.body}</span>
            </button>
          )) : <p className="muted">No conversations yet. Open a profile and message someone.</p>}
          <div className="manual-message">
            <label>User ID<input value={manualUserId} onChange={(e) => setManualUserId(e.target.value)} placeholder="Enter user id" /></label>
            <button className="ghost" onClick={() => loadMessages(manualUserId)}>Open</button>
          </div>
        </aside>

        <section className="card chat-box">
          <h2>{selectedUserId ? `Chat with user #${selectedUserId}` : 'Select a chat'}</h2>
          <div className="messages">
            {messages.map((message) => (
              <div key={message.id} className={message.sender_id === user.id ? 'bubble mine' : 'bubble'}>
                <strong>{message.sender_id === user.id ? 'You' : message.sender_name}</strong>
                <p>{message.body}</p>
                <small>{new Date(message.created_at).toLocaleString()}</small>
              </div>
            ))}
          </div>
          <form className="send-box" onSubmit={sendMessage}>
            <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message..." />
            <button type="submit">Send</button>
          </form>
          <button className="ghost" onClick={() => setPage('browse')}>Find more people</button>
        </section>
      </section>
    </main>
  );
}
