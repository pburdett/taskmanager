import { useState } from "react";
import TagInput from "./TagInput.jsx";

const emptyTask = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: "",
  tags: [],
};

export default function TaskForm({ initialTask, tagSuggestions, onSubmit, onCancel }) {
  const [task, setTask] = useState(() =>
    initialTask
      ? {
          title: initialTask.title,
          description: initialTask.description || "",
          priority: initialTask.priority,
          dueDate: initialTask.dueDate ? initialTask.dueDate.slice(0, 10) : "",
          tags: initialTask.tags.map((t) => t.name),
        }
      : emptyTask
  );
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!task.title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: task.title,
        description: task.description || null,
        priority: task.priority,
        dueDate: task.dueDate || null,
        tags: task.tags,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        className="task-form-title"
        placeholder="Task title"
        value={task.title}
        onChange={(e) => setTask({ ...task, title: e.target.value })}
        required
        autoFocus
      />
      <textarea
        placeholder="Description (optional)"
        value={task.description}
        onChange={(e) => setTask({ ...task, description: e.target.value })}
        rows={2}
      />
      <div className="task-form-row">
        <label>
          Priority
          <select value={task.priority} onChange={(e) => setTask({ ...task, priority: e.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>
          Due date
          <input type="date" value={task.dueDate} onChange={(e) => setTask({ ...task, dueDate: e.target.value })} />
        </label>
      </div>
      <TagInput tags={task.tags} onChange={(tags) => setTask({ ...task, tags })} suggestions={tagSuggestions} />
      <div className="task-form-actions">
        <button type="submit" disabled={submitting}>
          {initialTask ? "Save changes" : "Add task"}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
