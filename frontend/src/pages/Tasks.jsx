import { useEffect, useState } from 'react';
import { api } from '../api.js';
import TaskCard from '../components/TaskCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Tasks({ setPage, setSelectedTaskId }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ skill: '', location: '', status: 'open' });
  const [form, setForm] = useState({ title: '', description: '', skillNeeded: '', location: '', availability: '', expectedHours: 1 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadTasks() {
    const query = new URLSearchParams(filters).toString();
    try {
      setTasks(await api(`/tasks?${query}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadTasks(); }, []);

  async function createTask(event) {
    event.preventDefault();
    if (!user) return setPage('login');
    setError('');
    setSuccess('');
    try {
      await api('/tasks', { method: 'POST', body: form });
      setForm({ title: '', description: '', skillNeeded: '', location: '', availability: '', expectedHours: 1 });
      setSuccess('Task posted successfully.');
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function openTask(id) {
    setSelectedTaskId(id);
    setPage('taskDetail');
  }

  return (
    <main className="page">
      <section className="page-head">
        <span className="eyebrow">Task exchange</span>
        <h1>Post requests and offer swaps</h1>
        <p>Example: “I need help debugging my React app for 2 hours.”</p>
      </section>

      <section className="grid two top-align">
        <form className="card form-card" onSubmit={createTask}>
          <h2>Post a task</h2>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label>Skill needed<input value={form.skillNeeded} onChange={(e) => setForm({ ...form, skillNeeded: e.target.value })} /></label>
          <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <div className="two-col">
            <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
            <label>Hours<input type="number" min="0.5" step="0.5" value={form.expectedHours} onChange={(e) => setForm({ ...form, expectedHours: e.target.value })} /></label>
          </div>
          <label>Availability<input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} /></label>
          <button type="submit">Post task</button>
        </form>

        <section>
          <div className="card filter-card stacked">
            <input placeholder="Skill" value={filters.skill} onChange={(e) => setFilters({ ...filters, skill: e.target.value })} />
            <input placeholder="Location" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="open">Open</option>
              <option value="matched">Matched</option>
              <option value="completed">Completed</option>
              <option value="">All</option>
            </select>
            <button onClick={loadTasks}>Filter tasks</button>
          </div>
          <div className="task-list">
            {tasks.map((task) => <TaskCard key={task.id} task={task} onOpen={openTask} />)}
          </div>
        </section>
      </section>
    </main>
  );
}
