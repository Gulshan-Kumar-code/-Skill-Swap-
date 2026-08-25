import { MapPin, Star } from 'lucide-react';
import SkillTags from './SkillTags.jsx';

export default function UserCard({ user, onMessage, onView }) {
  return (
    <article className="card user-card">
      <div className="row-between">
        <div>
          <h3>{user.name}</h3>
          <p className="muted"><MapPin size={15} /> {user.location || 'Location not added'}</p>
        </div>
        {user.averageRating && <span className="rating"><Star size={16} /> {user.averageRating}</span>}
      </div>
      <p>{user.bio || 'No bio added yet.'}</p>
      <strong>Can help with</strong>
      <SkillTags items={user.skillsOffered} />
      <strong>Needs help with</strong>
      <SkillTags items={user.skillsNeeded} variant="secondary" />
      <p className="muted">Availability: {user.availability || 'Not specified'}</p>
      <div className="actions">
        <button onClick={() => onView(user.id)}>View profile</button>
        <button className="ghost" onClick={() => onMessage(user.id)}>Message</button>
      </div>
    </article>
  );
}
