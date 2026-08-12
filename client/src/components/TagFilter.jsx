export default function TagFilter({ tags, activeTag, onSelect }) {
  return (
    <div className="tag-filter">
      <button className={activeTag === null ? "active" : ""} onClick={() => onSelect(null)}>
        All tags
      </button>
      {tags.map((tag) => (
        <button key={tag.id} className={activeTag === tag.name ? "active" : ""} onClick={() => onSelect(tag.name)}>
          {tag.name} <span className="tag-count">{tag.taskCount}</span>
        </button>
      ))}
    </div>
  );
}
