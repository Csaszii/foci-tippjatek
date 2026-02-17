import mysql from "mysql2/promise"
import config from "../config/config"
import { computeLeaderboard } from "../utils/leaderboardCalc"

// Socket.io referencia
let io: any = null
export function setMatchSocketIO(socketIO: any) {
  io = socketIO
}

// Összes meccs lekérése
export const getMatches = async (_req: any, res: any) => {
  const connection = await mysql.createConnection(config.database)
  try {
    const [rows] = await connection.query(
      `SELECT match_id, group_name, team1, team2, match_date, stage, score1, score2, is_live
       FROM matches_ ORDER BY match_date`
    )
    res.status(200).send(rows)
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba a meccsek lekérésekor!" })
  } finally {
    await connection.end()
  }
}

// Új meccs (admin)
export const addMatch = async (req: any, res: any) => {
  const { team1, team2, match_date, group_name, stage } = req.body

  if (!(team1 && team2 && match_date)) {
    return res.status(400).send({ error: "Csapat nevek és dátum kötelező!" })
  }

  const connection = await mysql.createConnection(config.database)
  try {
    const [result] = (await connection.query(
      `INSERT INTO matches_ (group_name, team1, team2, match_date, stage)
       VALUES (?, ?, ?, ?, ?)`,
      [group_name || null, team1, team2, match_date, stage || "Csoportkör"]
    )) as any

    res.status(201).send({ match_id: result.insertId })
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba meccs hozzáadásakor!" })
  } finally {
    await connection.end()
  }
}

// Eredmény frissítés (admin) + Socket.io broadcast
export const updateScore = async (req: any, res: any) => {
  const { score1, score2, is_live } = req.body
  const { id } = req.params

  const connection = await mysql.createConnection(config.database)
  try {
    await connection.query(
      `UPDATE matches_ SET score1 = ?, score2 = ?, is_live = ? WHERE match_id = ?`,
      [score1 ?? null, score2 ?? null, is_live ? 1 : 0, id]
    )

    res.status(200).send({ success: true })

    // Broadcast: ranglista + meccsek frissítése
    try {
      const leaderboard = await computeLeaderboard()

      const [matches] = await connection.query(
        `SELECT match_id, group_name, team1, team2, match_date, stage, score1, score2, is_live
         FROM matches_ ORDER BY match_date`
      )

      if (io) {
        io.emit("leaderboard:update", leaderboard)
        io.emit("matches:update", matches)
        console.log(`📡 Broadcast (meccs #${id}: ${score1}-${score2})`)
      }
    } catch (e) {
      console.error("Broadcast hiba:", e)
    }
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba eredmény frissítésekor!" })
  } finally {
    await connection.end()
  }
}

// Meccs törlés (admin)
export const deleteMatch = async (req: any, res: any) => {
  const { id } = req.params

  const connection = await mysql.createConnection(config.database)
  try {
    await connection.query(`DELETE FROM matches_ WHERE match_id = ?`, [id])
    res.status(200).send({ success: true })
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba meccs törlésekor!" })
  } finally {
    await connection.end()
  }
}