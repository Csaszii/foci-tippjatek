import mysql from "mysql2/promise"
import config from "../config/config"

// Tipp leadása / frissítése
export const submitPrediction = async (req: any, res: any) => {
  const { match_id, score1, score2 } = req.body
  const userId = req.user.id

  if (score1 == null || score2 == null) {
    return res.status(400).send({ error: "Mindkét eredmény kötelező!" })
  }

  const connection = await mysql.createConnection(config.database)
  try {
    // Meccs lekérése
    const [matches] = (await connection.query(
      `SELECT * FROM matches_ WHERE match_id = ?`,
      [match_id]
    )) as any[]

    if (matches.length === 0) {
      return res.status(404).send({ error: "Meccs nem található!" })
    }

    const match = matches[0]

    // Ha már van eredmény vagy élő, nem lehet tippelni
    if (match.score1 != null || match.is_live) {
      return res.status(400).send({ error: "Erre a meccsre már nem lehet tippelni!" })
    }

    // Határidő ellenőrzés
    const deadline = new Date(match.match_date)
    deadline.setHours(deadline.getHours() - config.predictionDeadlineHours)
    if (new Date() > deadline) {
      return res.status(400).send({
        error: `A tippelés ${config.predictionDeadlineHours} órával a meccs előtt lezárult!`
      })
    }

    // Upsert
    await connection.query(
      `INSERT INTO predictions (user_id, match_id, score1, score2)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE score1 = VALUES(score1), score2 = VALUES(score2)`,
      [userId, match_id, score1, score2]
    )

    res.status(200).send({ success: true })
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba tipp mentésekor!" })
  } finally {
    await connection.end()
  }
}

// Saját tippjeim
export const getMyPredictions = async (req: any, res: any) => {
  const userId = req.user.id

  const connection = await mysql.createConnection(config.database)
  try {
    const [rows] = await connection.query(
      `SELECT prediction_id, user_id, match_id, score1, score2
       FROM predictions WHERE user_id = ?`,
      [userId]
    )
    res.status(200).send(rows)
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba tippek lekérésekor!" })
  } finally {
    await connection.end()
  }
}
