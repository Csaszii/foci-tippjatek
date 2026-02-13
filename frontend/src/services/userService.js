import { apiRequest } from "./api";

export async function getUsers() {
  return apiRequest("/users");
}
