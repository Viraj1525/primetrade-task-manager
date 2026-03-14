import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminAPI } from '../utils/api';
import Sidebar from '../components/Sidebar';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);
  const [page, setPage] = useState(1);

  const fetchUsers = () => {
    setLoading(true);
    adminAPI.getUsers({ page, limit: 15 })
      .then(({ data }) => { setUsers(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [page]);

  const handleToggle = async (id, currentStatus) => {
    setToggling(id);
    try {
      await adminAPI.toggleUser(id);
      toast.success(`User ${currentStatus ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch {
      toast.error('Action failed');
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Users</h1>
            <p className="page-subtitle">{meta.total ?? 0} registered users</p>
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{u.name?.[0]}</div>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{u.name}</span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td><span className={`badge role-${u.role}`}>{u.role}</span></td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-done' : 'badge-todo'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleToggle(u.id, u.isActive)}
                          disabled={toggling === u.id}
                        >
                          {toggling === u.id ? '…' : u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="pagination">
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <span className="page-info">Page {meta.page} of {meta.totalPages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
