import { Clock, MapPin } from 'lucide-react';

export default function TaskCard({ task, onOpen }) {
  return (
    <article className="card task-card">
      <div className="row-between">
        <div>
          <h3>{task.title}</h3>
          <p className="muted">Posted by {task.ownerName}</p>
        </div>
        <span className={`status ${task.status}`}>{task.status}</span>
      </div>
      <p>{task.description}</p>
      <div className="meta-grid">
        <span><strong>Skill:</strong> {task.skillNeeded}</span>
        <span><Clock size={15} /> {task.expectedHours} hour(s)</span>
        <span><MapPin size={15} /> {task.location || task.ownerLocation}</span>
      </div>
      <p className="muted">Availability: {task.availability || 'Flexible'}</p>
      <button onClick={() => onOpen(task.id)}>View & offer swap</button>
    </article>
  );
}
