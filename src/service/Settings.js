import { api } from "./Api";

// ---------------- ORGANIZATION ----------------
export const createOrganization = (data) => {
  return api.post("/organizations/create/", data);
};

// ---------------- ROLES ----------------

// GET /roles/{org_id}/getAll/  -> list all roles for this org
export const getRoles = (org_id) => {
  return api.get(`/roles/${org_id}/getAll/`);
};

// POST /roles/{org_id}/create/  -> org_id goes in the URL, NOT in the body
export const createRole = (org_id, data) => {
  return api.post(`/roles/${org_id}/create/`, data);
};

// PATCH /roles/{org_id}/update/{role_id}/
export const updateRole = (org_id, role_id, data) => {
  return api.patch(`/roles/${org_id}/update/${role_id}/`, data);
};

// GET /roles/{org_id}/getbyId/{role_id}/
export const getRoleById = (org_id, role_id) => {
  return api.get(`/roles/${org_id}/getbyId/${role_id}/`);
};

// DELETE /roles/{org_id}/delete/{role_id}/
export const deleteRole = (org_id, role_id) => {
  return api.delete(`/roles/${org_id}/delete/${role_id}/`);
};

// ---------------- ROLE PERMISSIONS ----------------

// GET /roles/{org_id}/{role_id}/permissions/
export const getRolePermissions = (org_id, role_id) => {
  return api.get(`/roles/${org_id}/${role_id}/permissions/`);
};

// PUT /roles/{org_id}/{role_id}/permissions/
export const updateRolePermissions = (org_id, role_id, data) => {
  return api.put(`/roles/${org_id}/${role_id}/permissions/`, data);
};

// ---------------- AUTH / PROFILE ----------------
// NOTE: exact change-password endpoint wasn't in the docs list you shared.
// Keeping this as-is — if this also fails, share the auth/change-password
// endpoint from your API docs and I'll correct the URL below.
export const changePassword = (data) => {
  return api.post(
    "/api/auth/users/change-password/",
    data
  );
};

// ===================== ROLES =====================



export const getPermissions = () => {
    return api.get("/api/auth/permissions/");
};

// DEPARTMENT CREATION

// Get all departments
export const getDepartments = (org_id) => {
  return api.get(`/department/${org_id}/getAll/`);
};



// Update department
export const toggleDepartmentStatus = (
  org_id,
  department_id,
  data
) => {
  return api.put(
    `/department/${org_id}/update/${department_id}/`,
    data
  );
};

export const updateDepartment = (org_id, department_id, data) => {
  return api.put(
    `/department/${org_id}/update/${department_id}/`,
    data
  );
};

export const createDepartment = (org_id, data) => {
  return api.post(`/department/${org_id}/create/`, data);
};

// ===================== NOTIFICATION PREFERENCES =====================

// GET notification preferences
export const getNotificationPreferences = () => {
  return api.get("/notifications/preferences/");
};

// UPDATE notification preferences
export const updateNotificationPreferences = (data) => {
  return api.put("/notifications/preferences/", data);
};
  

