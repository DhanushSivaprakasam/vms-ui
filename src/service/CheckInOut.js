// checkinout.js
// API service layer for the Check-in / Check-out page.
// Matches urls.py exactly — see note below on the QR scan endpoint.

import { api } from "./Api";

// ---- CONFIG -----------------------------------------------------------
// TODO: wire this to wherever the logged-in admin's org lives.
export const getOrgId = () => localStorage.getItem("org_id") || "ORG0001";

// ---- QR SCAN --------------------------------------------------------------
// IMPORTANT: urls.py does NOT expose a GET /visitor/<org_id>/qrcode/<qr_code>/
// lookup route. The only scan route that exists is:
//   POST /visitor/scan/   ->  QRScannerAPIView
// It takes { qr_code } in the body and decides check-in vs check-out itself
// (based on whether the visitor already has a check_in). Response shape:
//   { action: "checkin" | "checkout", visitor_id, visitor_name, status, ... }
//   or { message: "Invalid QR Code" } / { message: "Visitor already checked out" }
export const scanVisitorQr = (qr_code) => {
  return api.post(`/visitor/scan/`, { qr_code });
};

// ---- CHECK IN (manual / direct use) --------------------------------------
// Matches: path("visitor/<org_id>/<visitor_id>/checked_in/", CheckInAPIView...)
// CheckInAPIView requires "approval_code" in the body.
export const checkInVisitor = (org_id, visitor_id, approval_code) => {
  return api.patch(`/visitor/${org_id}/${visitor_id}/checked_in/`, {
    approval_code,
  });
};

// ---- CHECK OUT (manual / direct use) --------------------------------------
// Matches: path("visitor/<org_id>/<visitor_id>/checked_out/", CheckOutAPIView...)
export const checkOutVisitor = (org_id, visitor_id) => {
  return api.patch(`/visitor/${org_id}/${visitor_id}/checked_out/`);
};

// ---- VISITOR LIST (history table) --------------------------------------
// Matches: path("visitors/<org_id>/getAll/", VisitorListCreateView...)
export const fetchVisitors = (org_id = getOrgId()) => {
  return api.get(`/visitors/${org_id}/getAll/`);
};

// ---- SINGLE VISITOR (refresh the "Visitor Information" card) ------------
// Matches: path("visitors/<org_id>/getbyId/<visitor_id>/", VisitorRetrieveUpdateDestroyAPIView...)
export const fetchVisitorById = (org_id, visitor_id) => {
  return api.get(`/visitors/${org_id}/getbyId/${visitor_id}/`);
};

// ---- HELPERS -------------------------------------------------------------
export function formatDateTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  const datePart = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${datePart} ${timePart}`;
}

// Normalizes a Visitor record into the shape the UI needs, regardless of
// which endpoint it came from (getAll / getbyId).
export function normalizeVisitor(v) {
  if (!v) return null;

  const hostName =
    typeof v.host === "object" && v.host
      ? `${v.host.first_name || ""} ${v.host.last_name || ""}`.trim() ||
        v.host.email
      : v.host_name || v.host || "-";

  const orgName =
    typeof v.org_id === "object" && v.org_id
      ? v.org_id.name || v.org_id.org_name || v.org_id.org_id
      : v.organization_name || v.org_id || "-";

  return {
    visitorId: v.visitor_id,
    visitorCode: v.approval_code || v.visitor_id,
    name: v.name,
    phone: v.mobile,
    purpose: v.purpose,
    host: hostName || "-",
    organization: orgName || "-",
    checkIn: v.check_in || null,
    checkOut: v.check_out || null,
    status: v.check_out ? "closed" : v.check_in ? "checked_in" : "pending",
  };
}