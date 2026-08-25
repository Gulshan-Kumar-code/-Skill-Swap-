export default function SkillTags({ items = [], variant = 'primary' }) {
  return (
    <div className="tags">
      {items.length ? items.map((item) => <span key={item} className={`tag ${variant}`}>{item}</span>) : <span className="muted">No skills listed</span>}
    </div>
  );
}
