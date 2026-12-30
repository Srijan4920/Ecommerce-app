// The menu on the left (tabs on mobile) that switches between profile sections.
//
// Props:
//   tabs       - [{ id, label, icon }]
//   activeTab  - id of the tab that is currently open
//   onSelect   - function(id) called when a tab is clicked
//   onLogout   - function called when "Logout" is clicked

export default function ProfileSidebar({ tabs, activeTab, onSelect, onLogout }) {
  return (
    <nav className="pf-sidebar" aria-label="Account sections">
      <ul>
        {tabs.map((tab) => (
          <li key={tab.id}>
            <button
              className={`pf-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => onSelect(tab.id)}
              aria-current={activeTab === tab.id ? "page" : undefined}
            >
              <span className="pf-tab-icon" aria-hidden="true">
                {tab.icon}
              </span>
              {tab.label}
            </button>
          </li>
        ))}
      </ul>

      <button className="pf-logout" onClick={onLogout}>
        <span aria-hidden="true">🚪</span> Logout
      </button>
    </nav>
  );
}
