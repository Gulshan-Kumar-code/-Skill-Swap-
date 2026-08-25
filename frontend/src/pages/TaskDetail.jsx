import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function TaskDetail({ selectedTaskId, setPage }) {
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [offer, setOffer] = useState({ offerType: 'direct', offeredSkill: '', creditHours: 1, message: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadTask() {
    if (!selectedTaskId) return;
    try {
      setTask(await api(`/tasks/${selectedTaskId}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadTask(); }, [selectedTaskId]);

  async function submitOffer(event) {
    event.preventDefault();
    if (!user) return setPage('login');
    setError('');
    setSuccess('');
    try {
      await api(`/tasks/${selectedTaskId}/offers`, { method: 'POST', body: offer });
      setSuccess('Offer sent successfully.');
      setOffer({ offerType: 'direct', offeredSkill: '', creditHours: 1, message: '' });
      loadTask();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(offerId, status) {
    try {
      await api(`/swaps/${offerId}/status`, { method: 'PATCH', body: { status } });
      loadTask();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!selectedTaskId) return <div className="center-card">Select a task first.</div>;
  if (!task) return <div className="center-card">Loading task...</div>;

  const isOwner = user?.id === task.userId;

  return (
    <main className="page narrow">
      <article className="card">
        <span className={`status ${task.status}`}>{task.status}</span>
        <h1>{task.title}</h1>
        <p>{task.description}</p>
        <div className="meta-grid">
          <span><strong>Skill needed:</strong> {task.skillNeeded}</span>
          <span><strong>Location:</strong> {task.location || task.ownerLocation}</span>
          <span><strong>Expected:</strong> {task.expectedHours} hour(s)</span>
          <span><strong>Availability:</strong> {task.availability || 'Flexible'}</span>
        </div>
        <p className="muted">Posted by {task.ownerName}</p>
        <button className="ghost" onClick={() => setPage('tasks')}>Back to tasks</button>
      </article>

      {!isOwner && task.status === 'open' && (
        <form className="card form-card" onSubmit={submitOffer}>
          <h2>Make a swap offer</h2>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <label>Offer type
            <select value={offer.offerType} onChange={(e) => setOffer({ ...offer, offerType: e.target.value })}>
              <option value="direct">Direct skill swap</option>
              <option value="time_credit">Time-credit exchange</option>
            </select>
          </label>
          <label>Skill you offer<input value={offer.offeredSkill} onChange={(e) => setOffer({ ...offer, offeredSkill: e.target.value })} placeholder="Spanish, React, design..." /></label>
          <label>Credit hours<input type="number" min="0" step="0.5" value={offer.creditHours} onChange={(e) => setOffer({ ...offer, creditHours: e.target.value })} /></label>
          <label>Message<textarea value={offer.message} onChange={(e) => setOffer({ ...offer, message: e.target.value })} placeholder="Explain what you can do and what you want in exchange." /></label>
          <button type="submit">Send offer</button>
        </form>
      )}

      <article className="card">
        <h2>Offers</h2>
        {task.offers.length ? task.offers.map((item) => (
          <div className="list-row tall" key={item.id}>
            <div>
              <strong>{item.helper_name}</strong>
              <p>{item.message || 'No message added.'}</p>
              <p className="muted">Type: {item.offer_type} • Offers: {item.offered_skill || 'Time'} • Credits: {item.credit_hours}</p>
            </div>
            <div className="mini-actions">
              <span className={`status ${item.status}`}>{item.status}</span>
              {isOwner && item.status === 'pending' && <>
                <button onClick={() => updateStatus(item.id, 'accepted')}>Accept</button>
                <button className="ghost" onClick={() => updateStatus(item.id, 'rejected')}>Reject</button>
              </>}
              {user && [item.requester_id, item.helper_id].includes(user.id) && item.status === 'accepted' && (
                <button onClick={() => updateStatus(item.id, 'completed')}>Mark completed</button>
              )}
            </div>
          </div>
        )) : <p className="muted">No offers yet.</p>}
      </article>
    </main>
  );
}
