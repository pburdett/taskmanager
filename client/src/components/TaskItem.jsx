import { useState } from "react";
import TaskForm from "./TaskForm.jsx";

const STATUS_CYCLE = ["todo", "in_progress", "done"];
const STATUS_LABELS = { todo: "To do", in_progress: "In progress", done: "Done" };

export default function TaskItem({ task, tagSuggestions, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  function cycleStatus() {
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(task.status) + 1) % STATUS_CYCLE.length];
    onUpdate(task.id, { status: next });
  }

  if (editing) {
    return (
      <li className="task-item task-item-editing">
        <TaskForm
          initialTask={task}
          tagSuggestions={tagSuggestions}
          onCancel={() => setEditing(false)}
          onSubmit={async (patch) => {
            await onUpdate(task.id, patch);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  const isDone = task.status === "done";
  const overdue = task.dueDate && !isDone && new Date(task.dueDate) < new Date(new Date().toDateString());

  return (
    <li className={`task-item priority-${task.priority} ${isDone ? "task-done" : ""}`}>
      <button className={`status-dot status-${task.status}`} onClick={cycleStatus} title={STATUS_LABELS[task.status]} />
      <div className="task-item-body">
        <div className="task-item-title-row">
          <span className="task-title">{task.title}</span>
          {task.dueDate && (
            <span className={`due-date ${overdue ? "overdue" : ""}`}>
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        {task.tags.length > 0 && (
          <div className="task-tags">
            {task.tags.map((tag) => (
              <span className="tag-chip" key={tag.id}>
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="task-item-actions">
        <button onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
