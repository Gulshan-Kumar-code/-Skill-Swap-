import { Home, LogOut, MessageCircle, Search, UserRound, ClipboardList, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ page, setPage }) {
  const { user, logout } = useAuth();
  const navItems = user
    ? [
        ['dashboard', <Home size={18} />, 'Dashboard'],
        ['browse', <Search size={18} />, 'Browse'],
        ['tasks', <ClipboardList size={18} />, 'Tasks'],
        ['swaps', <Users size={18} />, 'Swaps'],
        ['messages', <MessageCircle size={18} />, 'Messages'],
        ['profile', <UserRound size={18} />, 'Profile']
      ]
    : [
        ['browse', <Search size={18} />, 'Browse'],
        ['tasks', <ClipboardList size={18} />, 'Tasks']
      ];

  return (
    <header className="navbar">
      <button className="brand" onClick={() => setPage(user ? 'dashboard' : 'browse')}>
        <span className="brand-mark">SS</span>
        <span>
          <strong>SkillSwap</strong>
          <small>Local exchange</small>
        </span>
      </button>

      <nav>
        {navItems.map(([key, icon, label]) => (
          <button key={key} onClick={() => setPage(key)} className={page === key ? 'active' : ''}>
            {icon} {label}
          </button>
        ))}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="hello">Hi, {user.name.split(' ')[0]}</span>
            <button className="ghost" onClick={logout}><LogOut size={16} /> Logout</button>
          </>
        ) : (
          <>
            <button className="ghost" onClick={() => setPage('login')}>Login</button>
            <button onClick={() => setPage('register')}>Join</button>
          </>
        )}
      </div>
    </header>
  );
}
