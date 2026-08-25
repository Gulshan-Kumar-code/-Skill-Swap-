import { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle, MessageCircle, Star, Users } from 'lucide-react';
import { api } from '../api.js';
import SkillTags from '../components/SkillTags.jsx';

export default function Dashboard({ setPage }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      setData(await api('/dashboard'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  if (error) return <div className="center-card error">{error}</div>;
  if (!data) return <div className="center-card">Loading dashboard...</div>;

  const stats = [
    ['Tasks posted', data.stats.tasksPosted, <CalendarClock />],
    ['Pending offers', data.stats.pendingOffers, <Users />],
    ['Completed swaps', data.stats.completedSwaps, <CheckCircle />],
    ['Messages', data.stats.conversations, <MessageCircle />],
    ['Rating', data.stats.averageRating || 'New', <Star />]
  ];

  return (
    <main className="page">
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Welcome back, {data.user.name}</h1>
          <p>{data.user.bio || 'Add a bio so people know how you can help.'}</p>
        </div>
        <button onClick={() => setPage('profile')}>Edit profile</button>
      </section>

      <section className="stats-grid">
        {stats.map(([label, value, icon]) => (
          <div className="stat-card" key={label}>{icon}<strong>{value}</strong><span>{label}</span></div>
        ))}
      </section>

      <section className="grid two">
        <article className="card">
          <h2>Your Skills</h2>
          <strong>Offering</strong>
          <SkillTags items={data.user.skillsOffered} />
          <strong>Need help with</strong>
          <SkillTags items={data.user.skillsNeeded} variant="secondary" />
        </article>

        <article className="card">
          <h2>Upcoming / Recent Swaps</h2>
          {data.swaps.length ? data.swaps.slice(0, 5).map((swap) => (
            <div className="list-row" key={swap.id}>
              <div>
                <strong>{swap.task_title}</strong>
                <p className="muted">{swap.requester_name} ↔ {swap.helper_name}</p>
              </div>
              <span className={`status ${swap.status}`}>{swap.status}</span>
            </div>
          )) : <p className="muted">No swaps yet. Browse tasks and make an offer.</p>}
        </article>
      </section>

      <section className="grid two">
        <article className="card">
          <h2>Your Posted Tasks</h2>
          {data.myTasks.length ? data.myTasks.map((task) => (
            <div className="list-row" key={task.id}>
              <div>
                <strong>{task.title}</strong>
                <p className="muted">Need: {task.skillNeeded}</p>
              </div>
              <span className={`status ${task.status}`}>{task.status}</span>
            </div>
          )) : <p className="muted">You have not posted a task yet.</p>}
        </article>

        <article className="card">
          <h2>Past Reviews</h2>
          {data.reviews.length ? data.reviews.map((review) => (
            <div className="review" key={review.id}>
              <strong>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</strong>
              <p>{review.comment}</p>
              <span className="muted">By {review.reviewer_name}</span>
            </div>
          )) : <p className="muted">No reviews yet.</p>}
        </article>
      </section>
    </main>
  );
}
