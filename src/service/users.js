import { api } from "./Api";

const getOrgId = () => localStorage.getItem("org_id");

// GET all users for the organization (paginated)
export const getUsers = (page = 1) => {
  const orgId = getOrgId();
  return api.get(`/users/${orgId}/getAll/`, {
    params: { page },
  });
};

// CREATE a new user
export const createUser = (payload) => {
  const orgId = getOrgId();
  return api.post(`/users/${orgId}/create/`, payload);
};

// UPDATE an existing user
export const updateUser = (userId, payload) => {
  const orgId = getOrgId();
  return api.put(`/users/${orgId}/update/${userId}/`, payload);
};

// DELETE a user
export const deleteUser = (userId) => {
  const orgId = getOrgId();
  return api.delete(`/users/${orgId}/delete/${userId}/`);
};

// GET all roles for the organization (used to populate role dropdowns)
export const getRoles = () => {
  const orgId = getOrgId();
  return api.get(`/roles/${orgId}/getAll/`);
};

// GET all departments for the organization (used to populate department dropdowns)
export const getDepartments = () => {
  const orgId = getOrgId();
  return api.get(`/department/${orgId}/getAll/`);
};