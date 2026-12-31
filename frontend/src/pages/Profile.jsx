import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { dummyProfileExtras } from "../data/dummyProfile.js";
import { formatPhone } from "../utils/profileFormat.js";
import ProfileHeader from "../components/profile/ProfileHeader.jsx";
import ProfileSidebar from "../components/profile/ProfileSidebar.jsx";
import PersonalInfo from "../components/profile/PersonalInfo.jsx";
import SectionPlaceholder from "../components/profile/SectionPlaceholder.jsx";
import AddressSection from "../components/profile/AddressSection.jsx";
import AccountSettings from "../components/profile/AccountSettings.jsx";
import WishlistSection from "../components/profile/WishlistSection.jsx";
import OrdersSection from "../components/profile/OrdersSection.jsx";
import "../components/profile/profile.css";

// The sections of the profile page. The open one is stored in the address bar
// (/profile?tab=orders), so a refresh or a shared link opens the same section.
const TABS = [
  { id: "personal", label: "Personal Information", icon: "👤" },
  { id: "addresses", label: "Addresses", icon: "📍" },
  { id: "orders", label: "My Orders", icon: "📦" },
  { id: "wishlist", label: "Wishlist", icon: "❤️" },
  { id: "settings", label: "Account Settings", icon: "⚙️" },
];

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Which tab is open? Fall back to the first one if the address is missing or wrong.
  const requestedTab = searchParams.get("tab");
  const activeTab = TABS.some((t) => t.id === requestedTab) ? requestedTab : TABS[0].id;
  const openTab = (id) => setSearchParams({ tab: id });
  // "Edit Profile" in the header opens the Personal Information tab straight in edit mode
  const startEditing = searchParams.get("edit") === "1";

  // Real name + email from the logged-in user, extras from dummy data for now
  const nameParts = user.name.trim().split(/\s+/);
  const profile = {
    firstName: nameParts[0],
    lastName: nameParts.slice(1).join(" "),
    fullName: user.name,
    email: user.email,
    phone: formatPhone(user.phone),
    ...dummyProfileExtras,
  };

  const handleLogout = () => {
    logout(); // clears the saved token and the user
    navigate("/");
  };

  // Decide what to show in the big area on the right
  const renderSection = () => {
    switch (activeTab) {
      case "personal":
        return (
          <PersonalInfo
            startEditing={startEditing}
            onClose={() => setSearchParams({ tab: "personal" })}
          />
        );
      case "addresses":
        return <AddressSection />;
      case "orders":
        return <OrdersSection />;
      case "wishlist":
        return <WishlistSection />;
      case "settings":
        return (
          <AccountSettings
            onEditInfo={() => setSearchParams({ tab: "personal", edit: "1" })}
            onLogout={handleLogout}
          />
        );
      default: {
        const tab = TABS.find((t) => t.id === activeTab);
        return <SectionPlaceholder title={tab.label} icon={tab.icon} />;
      }
    }
  };

  return (
    <div className="pf-page">
      <ProfileHeader profile={profile} onEdit={() => setSearchParams({ tab: "personal", edit: "1" })} />

      <div className="pf-layout">
        <ProfileSidebar tabs={TABS} activeTab={activeTab} onSelect={openTab} onLogout={handleLogout} />
        <div className="pf-content">{renderSection()}</div>
      </div>
    </div>
  );
}
