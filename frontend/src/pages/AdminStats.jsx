import { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';
import Sidebar from '../components/Sidebar';

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then(({ data }) => setStats(data.data))
      .finally(() => setLoading(false));
  }, []);

  const getCount = (status) =>
    stats?.tasksByStatus?.find((s) => s.status === status)?.count ?? 0;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Analytics</h1>
            <p className="page-subtitle">Platform-wide statistics</p>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 80 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-value">{stats?.totalUsers ?? 0}</div>
                <div className="stat-label">Total Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-value">{stats?.totalTasks ?? 0}</div>
                <div className="stat-label">Total Tasks</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>{getCount('done')}</div>
                <div className="stat-label">Done</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-value" style={{ color: 'var(--warning)' }}>{getCount('in_progress')}</div>
                <div className="stat-label">In Progress</div>
              </div>
            </div>

            {/* Task breakdown */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">Task Breakdown by Status</div>
              </div>
              {stats?.tasksByStatus?.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {stats.tasksByStatus.map(({ status, count }) => {
                    const total = stats.totalTasks || 1;
                    const pct = Math.round((count / total) * 100);
                    const colorMap = { todo: 'var(--text-muted)', in_progress: 'var(--warning)', done: 'var(--success)' };
                    return (
                      <div key={status}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                          <span style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
                            {status.replace('_', ' ')}
                          </span>
                          <span style={{ color: colorMap[status], fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div style={{ height: 8, background: 'var(--bg-secondary)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{
                            height: '100%',
                            width: `${pct}%`,
                            background: colorMap[status],
                            borderRadius: 4,
                            transition: 'width 0.6s ease',
                          }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state"><p>No task data yet.</p></div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
