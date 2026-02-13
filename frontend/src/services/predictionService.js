import { apiRequest } from "./api";

export async function submitPrediction(matchId, score1, score2) {
  return apiRequest("/predictions", {
    method: "POST",
    body: { match_id: matchId, score1, score2 },
  });
}

export async function getMyPredictions() {
  return apiRequest("/predictions/me");
}
