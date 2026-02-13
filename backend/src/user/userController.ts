import mysql from "mysql2/promise"
import config from "../config/config"

export const getUsers = async (_req: any, res: any) => {
  const connection = await mysql.createConnection(config.database)
  try {
    const [rows] = await connection.query(
      `SELECT u.user_id AS id, u.name, u.is_admin AS isAdmin, COUNT(p.prediction_id) as tip_count
       FROM users u
       LEFT JOIN predictions p ON p.user_id = u.user_id
       GROUP BY u.user_id
       ORDER BY u.name`
    )
    res.status(200).send(rows)
  } catch (e) {
    console.error(e)
    res.status(500).send({ error: "Szerver hiba felhasználók lekérésekor!" })
  } finally {
    await connection.end()
  }
}
