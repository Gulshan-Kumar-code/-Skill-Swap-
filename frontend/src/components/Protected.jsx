import { useAuth } from '../context/AuthContext.jsx';

export default function Protected({ children, setPage }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="center-card">Loading...</div>;
  if (!user) {
    return (
      <div className="center-card">
        <h2>Login required</h2>
        <p>You need an account to access this page.</p>
        <button onClick={() => setPage('login')}>Login now</button>
      </div>
    );
  }

  return children;
}
