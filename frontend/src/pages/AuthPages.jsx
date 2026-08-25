import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function csvToArray(text) {
  return text.split(',').map((item) => item.trim()).filter(Boolean);
}

export function LoginPage({ setPage }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: 'sara@example.com', password: 'password123' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
      setPage('dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-layout">
      <section className="hero-card">
        <span className="eyebrow">No money needed</span>
        <h1>Trade skills, favours, and time with your local community.</h1>
        <p>Login with a demo account to test dashboard, swaps, tasks, messages, and reviews.</p>
      </section>
      <form className="card form-card" onSubmit={submit}>
        <h2>Login</h2>
        {error && <p className="error">{error}</p>}
        <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button type="submit">Login</button>
        <button type="button" className="ghost" onClick={() => setPage('register')}>Create account</button>
      </form>
    </main>
  );
}

export function RegisterPage({ setPage }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    location: '',
    availability: '',
    bio: '',
    skillsOffered: '',
    skillsNeeded: ''
  });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await register({ ...form, skillsOffered: csvToArray(form.skillsOffered), skillsNeeded: csvToArray(form.skillsNeeded) });
      setPage('dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-layout wide">
      <section className="hero-card">
        <span className="eyebrow">Join the community</span>
        <h1>Offer what you know. Request what you need.</h1>
        <p>Example skills: Python tutoring, Figma design, bike repair, report formatting, React debugging.</p>
      </section>
      <form className="card form-card" onSubmit={submit}>
        <h2>Create account</h2>
        {error && <p className="error">{error}</p>}
        <div className="two-col">
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        </div>
        <div className="two-col">
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
        </div>
        <label>Availability<input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} placeholder="Weekends, evenings, online..." /></label>
        <label>Skills offered<input value={form.skillsOffered} onChange={(e) => setForm({ ...form, skillsOffered: e.target.value })} placeholder="Python, graphic design" /></label>
        <label>Skills needed<input value={form.skillsNeeded} onChange={(e) => setForm({ ...form, skillsNeeded: e.target.value })} placeholder="React, bike repair" /></label>
        <label>Bio<textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        <button type="submit">Create account</button>
      </form>
    </main>
  );
}
