import http from "http"
import { Server as SocketIOServer } from "socket.io"
import cron from "node-cron"
import app from "./app"
import dotenv from "dotenv"
import mysql from "mysql2/promise"
import bcrypt from "bcryptjs"
import config from "./config/config"
import { setMatchSocketIO } from "./match/matchController"
import { setSocketIO as setLiveScoreSocketIO, pollLiveScores } from "./services/liveScoreService"

dotenv.config()

const PORT = process.env.PORT || 3000

// HTTP szerver + Socket.io
const server = http.createServer(app)
const io = new SocketIOServer(server, {
  cors: { origin: "*" }
})

// Socket.io átadása a controllereknek
setMatchSocketIO(io)
setLiveScoreSocketIO(io)

io.on("connection", (socket) => {
  console.log(`🔌 Kliens csatlakozott: ${socket.id}`)
  socket.on("disconnect", () => {
    console.log(`❌ Kliens lecsatlakozott: ${socket.id}`)
  })
})

// async function seedAdmin() {
//   try {
//     const connection = await mysql.createConnection(config.database)
//     const [admins] = (await connection.query(
//       "SELECT user_id FROM users WHERE is_admin = 1"
//     )) as any[]

//     if (admins.length === 0) {
//       const hash = await bcrypt.hash(config.adminPassword, 10)
//       await connection.query(
//         "INSERT INTO users (name, password, is_admin) VALUES (?, ?, 1)",
//         ["Admin", hash]
//       )
//       console.log("👤 Admin felhasználó létrehozva (név: Admin, jelszó: .env-ben)")
//     }

//     await connection.end()
//   } catch (e) {
//     console.log("⚠️  Admin seed kihagyva (DB még nem kész?):", (e as any).message)
//   }
// }

async function start() {
  // await seedAdmin()

  server.listen(PORT, () => {
    console.log(`\n⚽ VB Tippjáték backend a ${PORT}-on fut`)
    console.log(`🔌 Socket.io aktív`)
    console.log(`⏰ Tippelési határidő: meccs előtt ${config.predictionDeadlineHours} órával`)

    if (process.env.FOOTBALL_API_KEY) {
      console.log(`🌐 Automatikus élő eredmény frissítés AKTÍV (30mp polling)`)
    } else {
      console.log(`📝 Nincs FOOTBALL_API_KEY – admin manuálisan frissít`)
    }
  })

  // Élő eredmény polling: 30 másodpercenként
  if (process.env.FOOTBALL_API_KEY) {
    cron.schedule("*/30 * * * * *", async () => {
      try {
        await pollLiveScores()
      } catch (e) {
        console.error("Live score polling hiba:", e)
      }
    })
  }

  console.log("DB config:", config.database)
}

start()