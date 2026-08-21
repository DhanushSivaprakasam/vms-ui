import { api } from "./Api";

export const createOrganization = (data) => {
  return api.post("/organizations/create/", data);
};
