import { api } from "./Api";

const getOrgId = () => localStorage.getItem("org_id");

/* Dashboard */

export const getDashboardData = (params = {}) => {
  const org_id = getOrgId();

  return api.get("/api/dashboard/", {
    params: {
      org_id,
      ...params,
    },
  });
};

export const getDashboardStats = (params = {}) =>
  api.get("/api/dashboard/", { params });

export const getTotalVisitors = () =>
  api.get("/total-visitors/");

export const getTotalAppointments = () =>
  api.get("/total-appointments/");

export const getCompletedVisits = () =>
  api.get("/completed-visits/");

export const getIncompleteVisits = () =>
  api.get("/incomplete-visits/");

export const getMostVisitedUser = () => {
  const org_id = getOrgId();
  return api.get(`/most-visited-user/${org_id}/`);
};

export const getLeastVisitedUser = () => {
  const org_id = getOrgId();
  return api.get(`/least-visited-user/${org_id}/`);
};

export const getTotalUsersVisited = () => {
  const org_id = getOrgId();
  return api.get(`/total-users-visited/${org_id}/`);
};

export const getVisitorStatistics = (params = {}) =>
  api.get("/api/visitor-stats/", { params });

export const getRecentActivities = (params = {}) =>
  api.get("/recent-activities/", { params });

export const getTopVisitedHosts = (params = {}) =>
  api.get("/top-visited-hosts/", { params });

/* Notifications */



// Get all notifications
export const getNotifications = (isRead = null) => {
  let url = "/api/notifications/";

  if (isRead === true) {
    url += "?is_read=true";
  } else if (isRead === false) {
    url += "?is_read=false";
  }

  return api.get(url);
};
// Mark notification as read
export const markNotificationRead = (notificationId) => {
  return api.patch(`/api/notifications/${notificationId}/`);
};

// Get unread notification count
export const getUnreadNotificationCount = () => {
  return api.get("/api/notifications/unread-count/");
};

export const approveAppointment = (appointmentId) =>
    api.post("/visit-approvals/create/", {
        appointment: appointmentId,
        approval_status: "APPROVED",
    });


export const rejectAppointment = (appointmentId) =>
    api.post("/visit-approvals/create/", {
        appointment: appointmentId,
        approval_status: "REJECTED",
    });