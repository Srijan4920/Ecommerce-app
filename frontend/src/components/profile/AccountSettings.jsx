import { useAuth } from "../../context/AuthContext.jsx";
import ChangePasswordForm from "./ChangePasswordForm.jsx";
import NotificationPreferences from "./NotificationPreferences.jsx";
import DeleteAccount from "./DeleteAccount.jsx";

// The "Account Settings" tab. It puts the settings cards together:
//   account information, change password, notification preferences, logout, delete account.
//
// Props:
//   onEditInfo - function() opens the Personal Information tab in edit mode
//   onLogout   - function() logs the user out

export default function AccountSettings({ onEditInfo, onLogout }) {
  const { user } = useAuth();

  return (
    <div className="pf-settings-stack">
      <section className="pf-panel pf-setting">
        <div className="pf-panel-head">
          <h2 className="pf-panel-title">👤 Account information</h2>
          <button className="btn btn-outline" onClick={onEditInfo}>
            Edit details
          </button>
        </div>
        <dl className="pf-info-grid">
          <div>
            <dt>Name</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Email (your login)</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </section>

      <ChangePasswordForm />
      <NotificationPreferences />

      <section className="pf-panel pf-setting">
        <div className="pf-panel-head">
          <div>
            <h2 className="pf-panel-title">🚪 Logout</h2>
            <p className="pf-hint">Sign out of ShopEasy on this device.</p>
          </div>
          <button className="btn pf-btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </section>

      <DeleteAccount />
    </div>
  );
}
