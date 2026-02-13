import mysql from "mysql2/promise"
import config from "../config/config"

function calcPoints(predS1: number, predS2: number, matchS1: number, matchS2: number): number {
  if (predS1 === matchS1 && predS2 === matchS2) return 3
  const pw = predS1 > predS2 ? 1 : predS1 < predS2 ? 2 : 0
  const mw = matchS1 > matchS2 ? 1 : matchS1 < matchS2 ? 2 : 0
  return pw === mw ? 1 : 0
}

export const getLeaderboard = async (_req: any, res: any) => {
  const connection = await mysql.createConnection(config.database)
  try {
    const [users] = (await connection.query(
      `SELECT user_id AS id, name FROM users WHERE is_admin = 0 ORDER BY name`
    )) as any[]

    const [matches] = (await connection.query(
      `SELECT match_id, score1, score2 FROM matches_ WHERE score1 IS NOT NULL`
    )) as any[]

    const [predictions] = (await connection.query(
      `SELECT user_id, match_id, score1, score2 FROM predictions`
    )) as any[]

    const matchMap: any = {}
    for (const m of matches) {
      matchMap[m.match_id] = m
    }

    const rankings = users.map((u: any) => {
      const userPreds = predictions.filter((p: any) => p.user_id === u.id)
      let total = 0, exact = 0, correct = 0

      userPreds.forEach((p: any) => {
        const m = matchMap[p.match_id]
        if (!m) return
        const pts = calcPoints(p.score1, p.score2, m.score1, m.score2)
        total += pts
        if (pts === 3) exact++
        else if (pts === 1) correct++
      })

      return {
        id: u.id,
        name: u.name,
        total,
        exact,
        correct,
        predictions: userPreds.length
      }
    })

    rankings.sort((a: any, b: any) => b.total - a.total || b.exact - a.exact)

    res.status(200).send({ rankings, playerCount: users.length })
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba ranglista lekérésekor!" })
  } finally {
    await connection.end()
  }
}
