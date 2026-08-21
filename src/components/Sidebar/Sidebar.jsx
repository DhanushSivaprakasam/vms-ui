import { useState } from "react";
import "./Sidebar.css";
import {
  FiBarChart2,
  FiFileText,
  FiLogOut,
  FiSettings,
  FiUsers,
  FiUserCheck,
  FiCamera,
} from "react-icons/fi";


const Sidebar = ({ role, permissions: permissionsProp, currentPage, setCurrentPage, onLogout }) => {
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);

  // Prefer the permissions prop (kept live by App.jsx). Fall back to
  // localStorage only if the prop wasn't passed, so nothing breaks.
  let permissions = permissionsProp;

  if (!permissions || Object.keys(permissions).length === 0) {
    const permissionData = localStorage.getItem("permissions");

    permissions =
      permissionData && permissionData !== "undefined"
        ? JSON.parse(permissionData)
        : {};
  }

  const navItems = [
      permissions?.dashboard && {
        page: "Dashboard",
        icon: <FiBarChart2 />,
      },

      permissions?.visitors && {
        page: "Visitors",
        icon: <FiUsers />,
      },

      permissions?.users && {
        page: "Users",
        icon: <FiUserCheck />,
      },

      permissions?.reports && {
        page: "Reports",
        icon: <FiFileText />,
      },

      permissions?.checkin_checkout && {
        page: "Check-in / Check-out",
        icon: <FiCamera />,
      },
    ].filter(Boolean);

  const roleLabel = role
    ? role.charAt(0).toUpperCase() + role.slice(1)
    : "";

  return (
  
     <div className="sidebar">

    <div className="sidebar-header">
      <div className="sidebar-logo-row">
        <div className="sidebar-logo-icon">V</div>
        <div className="sidebar-logo-text">
          VMS
          <span>Visitors Management</span>
        </div>
      </div>

      <div className="sidebar-role-badge">
        <div className="role-dot"></div>
        <span>
      {roleLabel}
    </span>
      </div>
    </div>

    <div className="sidebar-nav">
      <div className="nav-section-label">Main Menu</div>

      {navItems.map(({ page: pg, icon }) => (
        <button
          key={pg}
          className={`nav-btn ${currentPage === pg ? "active" : ""}`}
          onClick={() => setCurrentPage(pg)}
        >
          {icon}
          {pg}
        </button>
      ))}

      {permissions?.settings && (
        <button
          className={`nav-btn ${
            currentPage === "Settings" ? "active" : ""
          }`}
          onClick={() => setCurrentPage("Settings")}
        >
          <FiSettings />
          Settings
        </button>
      )}
    </div>

        <div className="sidebar-footer">
        <button
          className="nav-btn danger"
          onClick={() => setShowLogoutPopup(true)}
        >
          <FiLogOut />
          Logout
        </button>
      </div>

      {showLogoutPopup && (
        <div className="logout-popup-overlay">
          <div className="logout-popup">
            <h3>Logout</h3>

            <p>Are you sure you want to logout?</p>
            
            <div className="logout-popup-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowLogoutPopup(false)}
              >
                NO
              </button>

              <button
                className="confirm-btn"
                onClick={() => {
                  setShowLogoutPopup(false);
                  onLogout();
                }}
              >
                YES
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
      );
      };

export default Sidebar;