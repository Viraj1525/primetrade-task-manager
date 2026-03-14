import { NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

const NavItem = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
  >
    <span className="nav-icon">{icon}</span>
    {label}
  </NavLink>
);

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Prime<span>Trade</span>
      </div>

      <nav style={{ flex: 1 }}>
        <NavItem to="/dashboard" icon="▦" label="Dashboard" />
        <NavItem to="/tasks" icon="✓" label="Tasks" />
        {user?.role === 'admin' && (
          <>
            <NavItem to="/admin/users" icon="👥" label="Users" />
            <NavItem to="/admin/stats" icon="📊" label="Analytics" />
          </>
        )}
      </nav>

      <div className="sidebar-bottom">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, padding: '8px 8px' }}>
          <div className="avatar">{user?.name?.[0] || 'U'}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <span className={`badge role-${user?.role}`}>{user?.role}</span>
          </div>
        </div>
        <button className="nav-item" onClick={handleLogout} style={{ color: 'var(--danger)' }}>
          <span className="nav-icon">⏻</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}
