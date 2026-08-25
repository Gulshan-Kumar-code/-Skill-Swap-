import { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Protected from './components/Protected.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import Browse from './pages/Browse.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Messages from './pages/Messages.jsx';
import ProfileEdit from './pages/ProfileEdit.jsx';
import ProfileView from './pages/ProfileView.jsx';
import Swaps from './pages/Swaps.jsx';
import TaskDetail from './pages/TaskDetail.jsx';
import Tasks from './pages/Tasks.jsx';

export default function App() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('browse');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  useEffect(() => {
    if (!loading && user && page === 'browse') setPage('dashboard');
  }, [loading, user]);

  function renderPage() {
    if (page === 'login') return <LoginPage setPage={setPage} />;
    if (page === 'register') return <RegisterPage setPage={setPage} />;
    if (page === 'dashboard') return <Protected setPage={setPage}><Dashboard setPage={setPage} /></Protected>;
    if (page === 'browse') return <Browse setPage={setPage} setSelectedUserId={setSelectedUserId} />;
    if (page === 'viewProfile') return <ProfileView selectedUserId={selectedUserId} setPage={setPage} />;
    if (page === 'tasks') return <Tasks setPage={setPage} setSelectedTaskId={setSelectedTaskId} />;
    if (page === 'taskDetail') return <TaskDetail selectedTaskId={selectedTaskId} setPage={setPage} />;
    if (page === 'messages') {
      return (
        <Protected setPage={setPage}>
          <Messages selectedUserId={selectedUserId} setSelectedUserId={setSelectedUserId} setPage={setPage} />
        </Protected>
      );
    }
    if (page === 'profile') return <Protected setPage={setPage}><ProfileEdit /></Protected>;
    if (page === 'swaps') return <Protected setPage={setPage}><Swaps /></Protected>;
    return <Browse setPage={setPage} setSelectedUserId={setSelectedUserId} />;
  }

  return (
    <div className="app-shell">
      <Navbar page={page} setPage={setPage} />
      {renderPage()}
    </div>
  );
}
