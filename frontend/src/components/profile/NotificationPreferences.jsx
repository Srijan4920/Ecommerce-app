import { useState } from "react";
import api, { getErrorMessage } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

// "Notification preferences" card: three on/off switches that save as soon as you flip them.

const OPTIONS = [
  { key: "orderUpdates", title: "Order updates", text: "Emails when your order is placed, shipped or delivered" },
  { key: "offers", title: "Offers and deals", text: "Discounts and special offers" },
  { key: "newsletter", title: "Newsletter", text: "New arrivals and tips, once in a while" },
];

export default function NotificationPreferences() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [savingKey, setSavingKey] = useState(null); // which switch is being saved

  // (older logins may not have the preferences yet, so fall back to the defaults)
  const prefs = user.notifications || { orderUpdates: true, offers: false, newsletter: false };

  const handleToggle = async (key) => {
    setSavingKey(key);
    try {
      const res = await api.put("/auth/notifications", { [key]: !prefs[key] });
      updateUser(res.data.user); // the switch moves when the server confirms
      showToast("Preferences saved");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not save your preferences"), "error");
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <section className="pf-panel pf-setting">
      <h2 className="pf-panel-title">🔔 Notification preferences</h2>
      <ul className="pf-toggles">
        {OPTIONS.map(({ key, title, text }) => (
          <li key={key}>
            <div>
              <strong>{title}</strong>
              <small>{text}</small>
            </div>
            <button
              role="switch"
              aria-checked={prefs[key]}
              aria-label={title}
              className={`pf-switch ${prefs[key] ? "on" : ""}`}
              disabled={savingKey !== null}
              onClick={() => handleToggle(key)}
            >
              <span />
            </button>
          </li>
        ))}
      </ul>
      <p className="pf-hint">Your choices are saved, but this demo store does not actually send emails.</p>
    </section>
  );
}
