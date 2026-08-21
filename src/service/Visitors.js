


import { api, getOrgIdFromToken } from "./Api";

// Get All Visitors
export const getVisitors = () => {
  const ORG_ID = getOrgIdFromToken();
  return api.get(`/visitors/${ORG_ID}/getAll/`);
};

// Create Visitor
export const createVisitor = (data) => {
  const ORG_ID = getOrgIdFromToken();
  return api.post(`/visitors/${ORG_ID}/create/`, data);
};

// Get Visitor By Id
export const getVisitorById = (visitorId) => {
  const ORG_ID = getOrgIdFromToken();
  return api.get(`/visitors/${ORG_ID}/getbyId/${visitorId}/`);
};

// Update Visitor
export const updateVisitor = (visitorId, data) => {
  const ORG_ID = getOrgIdFromToken();
  return api.put(`/visitors/${ORG_ID}/update/${visitorId}/`, data);
};

// Patch Visitor
export const patchVisitor = (visitorId, data) => {
  const ORG_ID = getOrgIdFromToken();
  return api.patch(`/visitors/${ORG_ID}/update/${visitorId}/`, data);
};

// Delete Visitor
export const deleteVisitor = (visitorId) => {
  const ORG_ID = getOrgIdFromToken();
  return api.delete(`/visitors/${ORG_ID}/delete/${visitorId}/`);
};

// Check In Visitor
export const checkInVisitor = (visitorId) => {
  const ORG_ID = getOrgIdFromToken();
  return api.patch(`/visitor/${ORG_ID}/${visitorId}/checked_in/`);
};

// Check Out Visitor
export const checkOutVisitor = (visitorId) => {
  const ORG_ID = getOrgIdFromToken();
  return api.patch(`/visitor/${ORG_ID}/${visitorId}/checked_out/`);
};

// Scan QR
export const scanVisitorQR = (qr_code) => {
  return api.post("/visitor/scan/", {
    qr_code,
  });
};