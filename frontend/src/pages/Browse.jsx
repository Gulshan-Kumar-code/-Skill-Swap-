import { useEffect, useState } from 'react';
import { api } from '../api.js';
import UserCard from '../components/UserCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Browse({ setPage, setSelectedUserId }) {
  const { user } = useAuth();
  const [filters, setFilters] = useState({ skill: '', location: '', availability: '' });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  async function loadUsers() {
    const query = new URLSearchParams(filters).toString();
    try {
      setUsers(await api(`/users?${query}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadUsers(); }, []);

  function viewProfile(id) {
    setSelectedUserId(id);
    setPage('viewProfile');
  }

  function message(id) {
    if (!user) return setPage('login');
    setSelectedUserId(id);
    setPage('messages');
  }

  return (
    <main className="page">
      <section className="page-head">
        <span className="eyebrow">Community directory</span>
        <h1>Find people by skill, location, or availability</h1>
        <p>Search for people who can teach, fix, review, design, debug, or help with small favours.</p>
      </section>

      <section className="card filter-card">
        <input placeholder="Skill e.g. React, Python, bike" value={filters.skill} onChange={(e) => setFilters({ ...filters, skill: e.target.value })} />
        <input placeholder="Location e.g. Bahria, Gulshan" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
        <input placeholder="Availability e.g. weekend" value={filters.availability} onChange={(e) => setFilters({ ...filters, availability: e.target.value })} />
        <button onClick={loadUsers}>Search</button>
      </section>

      {error && <p className="error">{error}</p>}
      <section className="grid three">
        {users.map((profile) => (
          <UserCard key={profile.id} user={profile} onView={viewProfile} onMessage={message} />
        ))}
      </section>
    </main>
  );
}
