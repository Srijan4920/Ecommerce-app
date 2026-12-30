// Temporary box shown for sections we have not built yet.
// Each one is replaced by its real component in a later step.

export default function SectionPlaceholder({ title, icon }) {
  return (
    <div className="pf-panel pf-placeholder">
      <div className="empty-icon">{icon}</div>
      <h2>{title}</h2>
      <p>This section will be built in the next steps.</p>
    </div>
  );
}
