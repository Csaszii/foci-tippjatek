import { computeLeaderboard } from "../utils/leaderboardCalc"

export const getLeaderboard = async (_req: any, res: any) => {
  try {
    const data = await computeLeaderboard()
    res.status(200).send(data)
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba ranglista lekérésekor!" })
  }
}