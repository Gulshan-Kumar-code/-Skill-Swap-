import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

function arrayToCsv(items = []) {
  return items.join(', ');
}

function csvToArray(text) {
  return text.split(',').map((item) => item.trim()).filter(Boolean);
}

export default function ProfileEdit() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    location: user.location || '',
    availability: user.availability || '',
    bio: user.bio || '',
    skillsOffered: arrayToCsv(user.skillsOffered),
    skillsNeeded: arrayToCsv(user.skillsNeeded)
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const updated = await api('/users/me/profile', {
        method: 'PUT',
        body: {
          ...form,
          skillsOffered: csvToArray(form.skillsOffered),
          skillsNeeded: csvToArray(form.skillsNeeded)
        }
      });
      setUser(updated);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page narrow">
      <form className="card form-card" onSubmit={submit}>
        <span className="eyebrow">Profile settings</span>
        <h1>Update your skill swap profile</h1>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
        <label>Availability<input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} /></label>
        <label>Skills offered<input value={form.skillsOffered} onChange={(e) => setForm({ ...form, skillsOffered: e.target.value })} /></label>
        <label>Skills needed<input value={form.skillsNeeded} onChange={(e) => setForm({ ...form, skillsNeeded: e.target.value })} /></label>
        <label>Bio<textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        <button type="submit">Save profile</button>
      </form>
    </main>
  );
}
