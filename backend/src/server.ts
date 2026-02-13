import app from "./app"
import dotenv from "dotenv"
import mysql from "mysql2/promise"
import bcrypt from "bcryptjs"
import config from "./config/config"

dotenv.config()

const PORT = process.env.PORT || 3000

async function seedAdmin() {
  try {
    const connection = await mysql.createConnection(config.database)
    const [admins] = (await connection.query(
      "SELECT user_id FROM users WHERE is_admin = 1"
    )) as any[]

    if (admins.length === 0) {
      const hash = await bcrypt.hash(config.adminPassword, 10)
      await connection.query(
        "INSERT INTO users (name, password, is_admin) VALUES (?, ?, 1)",
        ["Admin", hash]
      )
      console.log("👤 Admin felhasználó létrehozva (név: Admin, jelszó: .env-ben)")
    }

    await connection.end()
  } catch (e) {
    console.log("⚠️  Admin seed kihagyva (DB még nem kész?):", (e as any).message)
  }
}

async function start() {
  await seedAdmin()

  app.listen(PORT, () => {
    console.log(`\n⚽ VB Tippjáték backend a ${PORT}-on fut`)
    console.log(`⏰ Tippelési határidő: meccs előtt ${config.predictionDeadlineHours} órával`)
  })

  console.log("DB config:", config.database)
}

start()
