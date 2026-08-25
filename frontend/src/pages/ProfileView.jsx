import { useEffect, useState } from 'react';
import { api } from '../api.js';
import SkillTags from '../components/SkillTags.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfileView({ selectedUserId, setPage }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedUserId) return;
    api(`/users/${selectedUserId}`).then(setProfile).catch((err) => setError(err.message));
  }, [selectedUserId]);

  if (!selectedUserId) return <div className="center-card">Select a profile from browse.</div>;
  if (error) return <div className="center-card error">{error}</div>;
  if (!profile) return <div className="center-card">Loading profile...</div>;

  return (
    <main className="page narrow">
      <article className="card profile-view">
        <span className="eyebrow">Member profile</span>
        <h1>{profile.name}</h1>
        <p className="muted">{profile.location || 'Location not added'} • {profile.availability || 'Availability not added'}</p>
        <p>{profile.bio || 'No bio added.'}</p>
        <h3>Skills offered</h3>
        <SkillTags items={profile.skillsOffered} />
        <h3>Skills needed</h3>
        <SkillTags items={profile.skillsNeeded} variant="secondary" />
        <div className="actions">
          <button onClick={() => setPage('browse')}>Back to browse</button>
          {user && user.id !== profile.id && <button className="ghost" onClick={() => setPage('messages')}>Message {profile.name.split(' ')[0]}</button>}
        </div>
      </article>

      <article className="card">
        <h2>Reviews {profile.averageRating ? `• ${profile.averageRating}/5` : ''}</h2>
        {profile.reviews.length ? profile.reviews.map((review) => (
          <div className="review" key={review.id}>
            <strong>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</strong>
            <p>{review.comment}</p>
            <span className="muted">By {review.reviewer_name}</span>
          </div>
        )) : <p className="muted">No reviews yet.</p>}
      </article>
    </main>
  );
}
