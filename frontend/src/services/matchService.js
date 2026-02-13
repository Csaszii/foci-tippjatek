import { apiRequest } from "./api";

export async function getMatches() {
  return apiRequest("/matches");
}

export async function addMatch(data) {
  return apiRequest("/matches", { method: "POST", body: data });
}

export async function updateScore(matchId, score1, score2, isLive) {
  return apiRequest(`/matches/${matchId}/score`, {
    method: "PUT",
    body: { score1, score2, is_live: isLive },
  });
}

export async function deleteMatch(matchId) {
  return apiRequest(`/matches/${matchId}`, { method: "DELETE" });
}
