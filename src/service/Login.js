import { api } from "./Api";

export const login = async (identifier, password) => {
  const trimmedIdentifier = String(identifier || "").trim();
  const payload = { password };

  if (trimmedIdentifier.includes("@")) {
    payload.email = trimmedIdentifier;
  } else {
    payload.username = trimmedIdentifier;
  }

  const response = await api.post("api/auth/login/", payload);
  return response.data;
};