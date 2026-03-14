import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';

const STATUS_COLORS = { todo: 'badge-todo', in_progress: 'badge-in_progress', done: 'badge-done' };
const PRIORITY_COLORS = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high' };
const INITIAL_SUMMARY = { total: 0, byStatus: { todo: 0, in_progress: 0, done: 0 } };

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      tasksAPI.getSummary(),
      tasksAPI.getAll({ limit: 5 }),
    ])
      .then(([summaryRes, tasksRes]) => {
        setSummary(summaryRes.data.data);
        setTasks(tasksRes.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Good morning, {user?.name?.split(' ')[0]}</h1>
            <p className="page-subtitle">Here&apos;s what&apos;s on your plate today</p>
          </div>
          <Link to="/tasks" className="btn btn-primary">+ New task</Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">All</div>
            <div className="stat-value">{summary.total ?? '-'}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Now</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>
              {summary.byStatus?.in_progress ?? 0}
            </div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Done</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              {summary.byStatus?.done ?? 0}
            </div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Next</div>
            <div className="stat-value" style={{ color: 'var(--text-muted)' }}>
              {summary.byStatus?.todo ?? 0}
            </div>
            <div className="stat-label">To Do</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Tasks</div>
              <div className="card-subtitle">Your 5 most recent tasks</div>
            </div>
            <Link to="/tasks" className="btn btn-ghost btn-sm">View all</Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <span className="spinner" style={{ width: 24, height: 24 }} />
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">...</div>
              <p>No tasks yet. <Link to="/tasks" style={{ color: 'var(--accent)' }}>Create one</Link></p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <div key={task.id} className="task-item">
                  <div className="task-body">
                    <div className="task-title">{task.title}</div>
                    {task.description && <div className="task-desc">{task.description}</div>}
                    <div className="task-meta">
                      <span className={`badge ${STATUS_COLORS[task.status]}`}>{task.status.replace('_', ' ')}</span>
                      <span className={`badge ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
                      {task.dueDate && (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Due {task.dueDate}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <div className="card-title">Your Profile</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {[
              { label: 'Name', value: user?.name },
              { label: 'Email', value: user?.email },
              { label: 'Role', value: <span className={`badge role-${user?.role}`}>{user?.role}</span> },
              { label: 'Member since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-' },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
