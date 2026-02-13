import { apiRequest } from "./api";

export async function getLeaderboard() {
  return apiRequest("/leaderboard");
}
