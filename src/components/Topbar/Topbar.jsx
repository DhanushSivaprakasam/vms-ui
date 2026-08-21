// 

import { useState, useRef, useEffect, useCallback } from "react";
import "./Topbar.css";

import { FiBell, FiX, FiUserPlus, FiCheckCircle, FiXCircle } from "react-icons/fi";
import {
  getNotifications,
  markNotificationRead,
  getUnreadNotificationCount,
  approveAppointment,
  rejectAppointment,
} from "../../service/Dashboard";

/* ────────────────────────────────────────────────────────────────
 *  NOTIFICATION HELPERS
 * ──────────────────────────────────────────────────────────────── */
const getRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TYPE_META = {
  visitor_requested: { icon: FiUserPlus, className: "type-requested" },
  visitor_approved: { icon: FiCheckCircle, className: "type-approved" },
  visitor_rejected: { icon: FiXCircle, className: "type-rejected" },
};
const getTypeMeta = (type) => TYPE_META[type] || { icon: FiBell, className: "type-default" };

const Topbar = ({ currentPage, pageSubtitle, role }) => {
  const fullName = localStorage.getItem("full_name") || "User";
  const roleName = localStorage.getItem("role") || role || "";

  const initials = fullName
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const date = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [allCount, setAllCount] = useState(0); // for "X total" in header
  const [unreadCount, setUnreadCount] = useState(0);
  const [showCenter, setShowCenter] = useState(false); // full-screen panel
  const [activeNotification, setActiveNotification] = useState(null); // opens approval modal
  const [toast, setToast] = useState(null);
  const notificationRef = useRef(null);

  
  const fetchNotifications = useCallback(async (tab) => {
  try {
    let res;

    if (tab === "unread") {
      res = await getNotifications(false); // is_read=false
    } else if (tab === "read") {
      res = await getNotifications(true); // is_read=true
    } else {
      res = await getNotifications(); // all
    }

    const payload = res.data;

    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.results)
      ? payload.results
      : [];

    setNotifications(list);
    setAllCount(list.length);
  } catch (err) {
    console.error(err);
    setNotifications([]);
  }
}, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await getUnreadNotificationCount();
      setUnreadCount(res.data.unread_count);
    } catch (err) {
      console.error("Unread count fetch error:", err);
    }
  }, []);

  const handleTabChange = (tab) => {
  setActiveTab(tab);
  fetchNotifications(tab);
};

  const handleNotificationClick = async (notification) => {
    // Unread visitor-request notifications open the approval modal instead of just marking read
    if (!notification.is_read && notification.type === "visitor_requested") {
      setActiveNotification(notification);
      return;
    }

    setNotifications((prev) =>
      prev.map((n) =>
        n.notification_id === notification.notification_id ? { ...n, is_read: true } : n
      )
    );

    if (!notification.is_read) {
      try {
        await markNotificationRead(notification.notification_id);
        fetchUnreadCount();
        fetchNotifications();
      } catch (err) {
        console.error("Mark as read error:", err);
      }
    }
  };

  
  const [decision, setDecision] = useState(null); // approve | reject | null
  const [submitting, setSubmitting] = useState(false);
  const [approvalError, setApprovalError] = useState("");

  const closeApprovalModal = () => {
    setActiveNotification(null);
    setDecision(null);
    setApprovalError("");
  };

  const handleApprovalSubmit = async () => {
    if (!decision || !activeNotification) return;

    setSubmitting(true);
    setApprovalError("");

    try {
      console.log("===== ACTIVE NOTIFICATION =====");
      console.log(activeNotification);

      console.log("===== APPOINTMENT ID =====");
      console.log(activeNotification?.appointment_id);

      if (decision === "approve") {
        await approveAppointment(activeNotification.appointment_id);
      } else {
        await rejectAppointment(activeNotification.appointment_id);
      }

      await markNotificationRead(activeNotification.notification_id);

      setToast(decision === "approve" ? "Visitor approved" : "Visitor rejected");

      closeApprovalModal();
      fetchNotifications();
      fetchUnreadCount();

      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error("Approval submit error:", err);
      console.log("Response:", err.response?.data);
      setApprovalError(
        JSON.stringify(err.response?.data || "Something went wrong")
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Poll notifications + counts every 10s
  useEffect(() => {
  fetchNotifications(activeTab);
  fetchUnreadCount();

  const interval = setInterval(() => {
    fetchNotifications(activeTab);
    fetchUnreadCount();
  }, 10000);

  return () => clearInterval(interval);
}, [activeTab, fetchNotifications, fetchUnreadCount]);
  // Close full-screen center on Escape
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setShowCenter(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-page-title">
        <h1>{currentPage}</h1>
        {pageSubtitle && <p className="topbar-page-subtitle">{pageSubtitle}</p>}
      </div>

      <div className="topbar-right">
        <div className="topbar-date">{date}</div>

        {/* ── Notification Bell ── */}
        <div className="notification-bell-wrapper" ref={notificationRef}>
          <button className="topbar-icon-btn" onClick={() => setShowCenter(true)}>
            <FiBell />
            {unreadCount > 0 && (
              <span className="topbar-notification-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </div>

        <div className="user-profile">
          <div className="topbar-avatar">{initials}</div>
          <div className="user-details">
            <span className="user-name">
              {fullName}
            </span>
            <span className="user-role">{roleName}</span>
          </div>
        </div>
      </div>

      {/* ── FULL-SCREEN NOTIFICATION CENTER ── */}
      {showCenter && (
        <div className="notification-center-overlay">
          <div className="notification-center">
            <div className="notification-center-header">
  <div>
    <h2>Notifications</h2>
    <span className="notification-center-total">
      {allCount} total
    </span>
  </div>

  <div className="topbar-notification-filter">

  <button
    className={`notification-filter-btn ${
      activeTab === "all" ? "active" : ""
    }`}
    onClick={() => handleTabChange("all")}
  >
    All
  </button>

  <button
    className={`notification-filter-btn ${
      activeTab === "read" ? "active" : ""
    }`}
    onClick={() => handleTabChange("read")}
  >
    Read
  </button>

  <button
    className={`notification-filter-btn ${
      activeTab === "unread" ? "active" : ""
    }`}
    onClick={() => handleTabChange("unread")}
  >
    Unread
  </button>

</div>
  <button
    className="notification-center-close"
    onClick={() => setShowCenter(false)}
  >
    <FiX />
  </button>
</div>
            <div className="notification-center-list">
              {notifications.length === 0 ? (
                <p className="notification-center-empty">No notifications available</p>
              ) : (
                notifications.map((item) => {
                  const { icon: Icon, className } = getTypeMeta(item.type);
                  const isUnread = !item.is_read;
                  return (
                    <div
                      key={item.notification_id}
                      className={`notification-card ${isUnread ? "unread" : "read"}`}
                      onClick={() => handleNotificationClick(item)}
                    >
                      <div className={`notification-card-icon ${className}`}>
                        <Icon />
                      </div>

                      <div className="notification-card-body">
                        <div className="notification-card-top">
                          <strong className="notification-card-title">{item.title}</strong>
                          <div className="notification-card-top-right">
                            {isUnread && <span className="notification-new-badge">New</span>}
                            <span className="notification-card-time">
                              {getRelativeTime(item.created_at)}
                            </span>
                          </div>
                        </div>

                        <p className="notification-card-message">{item.message}</p>

                        {(item.visitor_name || item.company || item.purpose) && (
                          <div className="notification-card-details">
                            {item.visitor_name && (
                              <div className="notification-detail">
                                <span className="detail-label">Visitor Name</span>
                                <span className="detail-value">{item.visitor_name}</span>
                              </div>
                            )}
                            {item.company && (
                              <div className="notification-detail">
                                <span className="detail-label">Company</span>
                                <span className="detail-value">{item.company}</span>
                              </div>
                            )}
                            {item.purpose && (
                              <div className="notification-detail">
                                <span className="detail-label">Purpose</span>
                                <span className="detail-value">{item.purpose}</span>
                              </div>
                            )}
                            {item.host_name && (
                              <div className="notification-detail">
                                <span className="detail-label">Host</span>
                                <span className="detail-value">{item.host_name}</span>
                              </div>
                            )}
                            {item.visit_date && (
                              <div className="notification-detail">
                                <span className="detail-label">Visit Date</span>
                                <span className="detail-value">{item.visit_date}</span>
                              </div>
                            )}
                            {item.status && (
                              <div className="notification-detail">
                                <span className="detail-label">Status</span>
                                <span
                                  className={`detail-status status-${item.status?.toLowerCase()}`}
                                >
                                  {item.status}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <span className={`notification-dot ${isUnread ? "unread" : "read"}`} />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* ── VISITOR APPROVAL MODAL ── */}
          {activeNotification && (
            <div className="approval-modal-overlay" onClick={closeApprovalModal}>
              <div className="approval-modal" onClick={(e) => e.stopPropagation()}>
                <div className="approval-modal-header">
                  <h3>Visitor Request</h3>
                  <button className="approval-modal-close" onClick={closeApprovalModal}>
                    <FiX />
                  </button>
                </div>

                <div className="approval-modal-body">
                  <div className="approval-field-grid">
                    {[
                      { label: "Name", value: activeNotification.visitor_name },
                      { label: "Email", value: activeNotification.visitor_email },
                      { label: "Phone", value: activeNotification.visitor_phone },
                      { label: "Company", value: activeNotification.company },
                      { label: "Purpose", value: activeNotification.purpose },
                      { label: "Host Name", value: activeNotification.host_name },
                      { label: "Appointment Date", value: activeNotification.visit_date },
                      { label: "Appointment Time", value: activeNotification.visit_time },
                    ].map(
                      (f) =>
                        f.value && (
                          <div className="approval-field" key={f.label}>
                            <span className="approval-field-label">{f.label}</span>
                            <span className="approval-field-value">{f.value}</span>
                          </div>
                        )
                    )}
                  </div>

                  <div className="approval-action">
                    <span className="approval-action-title">Approval Action</span>

                    <label className="approval-checkbox">
                      <input
                        type="checkbox"
                        checked={decision === "approve"}
                        onChange={() => setDecision(decision === "approve" ? null : "approve")}
                      />
                      Approve Visitor
                    </label>

                    <label className="approval-checkbox">
                      <input
                        type="checkbox"
                        checked={decision === "reject"}
                        onChange={() => setDecision(decision === "reject" ? null : "reject")}
                      />
                      Reject Visitor
                    </label>
                  </div>

                  {approvalError && <p className="approval-error">{approvalError}</p>}
                </div>

                <div className="approval-modal-footer">
                  <button
                    className="approval-btn-secondary"
                    onClick={closeApprovalModal}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    className="approval-btn-primary"
                    onClick={handleApprovalSubmit}
                    disabled={!decision || submitting}
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {toast && <div className="notification-toast">{toast}</div>}
        </div>
      )}
    </div>
  );
};

export default Topbar;
