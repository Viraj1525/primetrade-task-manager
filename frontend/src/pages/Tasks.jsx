import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { tasksAPI } from '../utils/api';
import Sidebar from '../components/Sidebar';
import TaskModal from '../components/TaskModal';

const STATUS_COLORS = { todo: 'badge-todo', in_progress: 'badge-in_progress', done: 'badge-done' };
const PRIORITY_COLORS = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high' };

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ page: 1, limit: 10, status: '', priority: '', search: '' });
  const [modal, setModal] = useState({ open: false, task: null });
  const [deleting, setDeleting] = useState(null);

  const fetchTasks = useCallback(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    tasksAPI.getAll(params)
      .then(({ data }) => { setTasks(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleFilterChange = (e) => {
    setFilters((p) => ({ ...p, [e.target.name]: e.target.value, page: 1 }));
  };

  const handleSave = async (form) => {
    try {
      if (modal.task) {
        await tasksAPI.update(modal.task.id, form);
        toast.success('Task updated');
      } else {
        await tasksAPI.create(form);
        toast.success('Task created');
      }
      setModal({ open: false, task: null });
      fetchTasks();
    } catch (err) {
      throw err;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    setDeleting(id);
    try {
      await tasksAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  const handleQuickStatus = async (task, status) => {
    try {
      await tasksAPI.update(task.id, { status });
      toast.success(`Marked as ${status.replace('_', ' ')}`);
      fetchTasks();
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Tasks</h1>
            <p className="page-subtitle">{meta.total ?? 0} total tasks</p>
          </div>
          <button className="btn btn-primary" onClick={() => setModal({ open: true, task: null })}>
            + New task
          </button>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <input
            className="form-input search-input"
            name="search"
            placeholder="Search tasks…"
            value={filters.search}
            onChange={handleFilterChange}
          />
          <select className="form-select" name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select className="form-select" name="priority" value={filters.priority} onChange={handleFilterChange}>
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ page: 1, limit: 10, status: '', priority: '', search: '' })}>
            Clear
          </button>
        </div>

        {/* Task list */}
        <div className="card">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>No tasks found. Create your first one!</p>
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
                      {task.dueDate && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>📅 {task.dueDate}</span>}
                      {/* user info if admin */}
                      {task.user && (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>👤 {task.user.name}</span>
                      )}
                    </div>
                  </div>

                  <div className="task-actions">
                    {task.status !== 'done' && (
                      <button
                        className="btn btn-success btn-sm"
                        title="Mark done"
                        onClick={() => handleQuickStatus(task, 'done')}
                      >✓</button>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal({ open: true, task })}>Edit</button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(task.id)}
                      disabled={deleting === task.id}
                    >
                      {deleting === task.id ? '…' : 'Del'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-ghost btn-sm"
                disabled={filters.page <= 1}
                onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
              >← Prev</button>
              <span className="page-info">Page {meta.page} of {meta.totalPages}</span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={filters.page >= meta.totalPages}
                onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
              >Next →</button>
            </div>
          )}
        </div>
      </main>

      {modal.open && (
        <TaskModal
          task={modal.task}
          onClose={() => setModal({ open: false, task: null })}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
