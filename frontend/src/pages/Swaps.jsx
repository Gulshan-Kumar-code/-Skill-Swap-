import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Swaps() {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [reviews, setReviews] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadSwaps() {
    try {
      setSwaps(await api('/swaps'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadSwaps(); }, []);

  async function updateStatus(id, status) {
    setError('');
    setMessage('');
    try {
      await api(`/swaps/${id}/status`, { method: 'PATCH', body: { status } });
      setMessage(`Swap marked as ${status}.`);
      loadSwaps();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitReview(event, swap) {
    event.preventDefault();
    const revieweeId = swap.requester_id === user.id ? swap.helper_id : swap.requester_id;
    const form = reviews[swap.id] || { rating: 5, comment: '' };
    setError('');
    setMessage('');
    try {
      await api('/reviews', { method: 'POST', body: { swapId: swap.id, revieweeId, rating: Number(form.rating), comment: form.comment } });
      setMessage('Review submitted successfully.');
      setReviews({ ...reviews, [swap.id]: { rating: 5, comment: '' } });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <section className="page-head">
        <span className="eyebrow">Swap management</span>
        <h1>Track offers, accepted swaps, completed work, and reviews</h1>
      </section>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <section className="grid two">
        {swaps.map((swap) => {
          const isRequester = swap.requester_id === user.id;
          const otherName = isRequester ? swap.helper_name : swap.requester_name;
          const form = reviews[swap.id] || { rating: 5, comment: '' };
          return (
            <article className="card" key={swap.id}>
              <div className="row-between">
                <div>
                  <h2>{swap.task_title}</h2>
                  <p className="muted">With {otherName} • Skill: {swap.skill_needed}</p>
                </div>
                <span className={`status ${swap.status}`}>{swap.status}</span>
              </div>
              <p>{swap.message || 'No offer message.'}</p>
              <p><strong>Exchange:</strong> {swap.offer_type === 'direct' ? `Direct skill swap: ${swap.offered_skill}` : `${swap.credit_hours} time-credit hour(s)`}</p>
              <div className="actions wrap">
                {isRequester && swap.status === 'pending' && <>
                  <button onClick={() => updateStatus(swap.id, 'accepted')}>Accept</button>
                  <button className="ghost" onClick={() => updateStatus(swap.id, 'rejected')}>Reject</button>
                </>}
                {swap.status === 'accepted' && <button onClick={() => updateStatus(swap.id, 'completed')}>Mark completed</button>}
                {swap.status === 'completed' && (
                  <form className="inline-review" onSubmit={(event) => submitReview(event, swap)}>
                    <select value={form.rating} onChange={(e) => setReviews({ ...reviews, [swap.id]: { ...form, rating: e.target.value } })}>
                      <option value="5">5 stars</option>
                      <option value="4">4 stars</option>
                      <option value="3">3 stars</option>
                      <option value="2">2 stars</option>
                      <option value="1">1 star</option>
                    </select>
                    <input placeholder="Review comment" value={form.comment} onChange={(e) => setReviews({ ...reviews, [swap.id]: { ...form, comment: e.target.value } })} />
                    <button type="submit">Review</button>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
