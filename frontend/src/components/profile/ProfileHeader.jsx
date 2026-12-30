// The card at the top of the profile page:
// avatar, full name, email, phone number and the "Edit Profile" button.
//
// Props:
//   profile  - { fullName, email, phone, avatar }
//   onEdit   - function called when "Edit Profile" is clicked

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ProfileHeader({ profile, onEdit }) {
  const { fullName, email, phone, avatar } = profile;

  return (
    <section className="pf-header">
      <div className="pf-header-banner" aria-hidden="true" />

      <div className="pf-header-body">
        {/* Profile picture, or the user's initials as a default avatar */}
        <div className="pf-avatar">
          {avatar ? <img src={avatar} alt={`${fullName}'s profile`} /> : <span>{getInitials(fullName)}</span>}
        </div>

        <div className="pf-header-info">
          <h1>{fullName}</h1>
          <p className="pf-contact">
            <span aria-hidden="true">✉️</span> {email}
          </p>
          <p className="pf-contact">
            <span aria-hidden="true">📞</span>{" "}
            {phone ? phone : <em>No mobile number added yet</em>}
          </p>
        </div>

        <button className="btn btn-outline pf-edit-btn" onClick={onEdit}>
          ✏️ Edit Profile
        </button>
      </div>
    </section>
  );
}
