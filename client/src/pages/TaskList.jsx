import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskItem from "../components/TaskItem.jsx";
import TagFilter from "../components/TagFilter.jsx";

const STATUS_FILTERS = [
  { value: null, label: "All" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
];

export default function TaskList() {
  const { token, user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [tags, setTags] = useState([]);
  const [statusFilter, setStatusFilter] = useState(null);
  const [tagFilter, setTagFilter] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      const data = await api.listTasks(token, { status: statusFilter, tag: tagFilter });
      setTasks(data);
    } catch (err) {
      setError(err.message);
    }
  }, [token, statusFilter, tagFilter]);

  const loadTags = useCallback(async () => {
    try {
      const data = await api.listTags(token);
      setTags(data);
    } catch (err) {
      setError(err.message);
    }
  }, [token]);

  useEffect(() => {
    setLoading(true);
    Promise.all([loadTasks(), loadTags()]).finally(() => setLoading(false));
  }, [loadTasks, loadTags]);

  async function handleCreate(newTask) {
    await api.createTask(token, newTask);
    setShowForm(false);
    await Promise.all([loadTasks(), loadTags()]);
  }

  async function handleUpdate(id, patch) {
    await api.updateTask(token, id, patch);
    await Promise.all([loadTasks(), loadTags()]);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;
    await api.deleteTask(token, id);
    await Promise.all([loadTasks(), loadTags()]);
  }

  const tagSuggestions = tags.map((t) => t.name);

  return (
    <div className="task-page">
      <header className="task-page-header">
        <h1>Tasks</h1>
        <div className="header-right">
          <span className="user-email">{user?.email}</span>
          <button className="secondary" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="status-filter">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.label}
            className={statusFilter === f.value ? "active" : ""}
            onClick={() => setStatusFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <TagFilter tags={tags} activeTag={tagFilter} onSelect={setTagFilter} />

      {showForm ? (
        <TaskForm tagSuggestions={tagSuggestions} onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
      ) : (
        <button className="add-task-button" onClick={() => setShowForm(true)}>
          + Add task
        </button>
      )}

      {loading ? (
        <p>Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="empty-state">No tasks here yet.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              tagSuggestions={tagSuggestions}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
