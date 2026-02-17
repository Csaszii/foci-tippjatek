import mysql from "mysql2/promise"
import config from "../config/config"
import { computeLeaderboard } from "../utils/leaderboardCalc"

const API_KEY = process.env.FOOTBALL_API_KEY || ""
const API_HOST = "v3.football.api-sports.io"

// VB 2026 league ID (API-Football-ban a World Cup ID: 1)
// Ezt majd frissíteni kell ha kiderül a pontos ID
const WORLD_CUP_LEAGUE_ID = 1

let io: any = null

export function setSocketIO(socketIO: any) {
  io = socketIO
}

// Csapatnevek mapping: API-Football angol név → magyar név az adatbázisban
const TEAM_NAME_MAP: { [key: string]: string } = {
  "Germany": "Németország",
  "Scotland": "Skócia",
  "Switzerland": "Svájc",
  "Hungary": "Magyarország",
  "Spain": "Spanyolország",
  "Croatia": "Horvátország",
  "Italy": "Olaszország",
  "Albania": "Albánia",
  "England": "Anglia",
  "Serbia": "Szerbia",
  "Denmark": "Dánia",
  "Slovenia": "Szlovénia",
  "France": "Franciaország",
  "Austria": "Ausztria",
  "Netherlands": "Hollandia",
  "Poland": "Lengyelország",
}

function mapTeamName(englishName: string): string {
  return TEAM_NAME_MAP[englishName] || englishName
}

// Élő meccsek lekérése az API-Football-ból
async function fetchLiveMatches(): Promise<any[]> {
  if (!API_KEY) {
    return []
  }

  try {
    const response = await fetch(`https://${API_HOST}/fixtures?live=all`, {
      headers: {
        "x-apisports-key": API_KEY
      }
    })

    if (!response.ok) {
      console.error(`API-Football hiba: ${response.status}`)
      return []
    }

    const data = await response.json()
    return data.response || []
  } catch (e) {
    console.error("API-Football fetch hiba:", e)
    return []
  }
}

// Fő polling logika
export async function pollLiveScores() {
  if (!API_KEY) {
    return // Ha nincs API key, nem csinálunk semmit (admin manuálisan frissít)
  }

  const liveMatches = await fetchLiveMatches()
  if (liveMatches.length === 0) return

  const connection = await mysql.createConnection(config.database)
  let anyUpdated = false

  try {
    // DB-ből az összes meccsünk
    const [dbMatches] = (await connection.query(
      `SELECT match_id, team1, team2, score1, score2, is_live FROM matches_`
    )) as any[]

    for (const apiMatch of liveMatches) {
      const homeTeam = mapTeamName(apiMatch.teams?.home?.name || "")
      const awayTeam = mapTeamName(apiMatch.teams?.away?.name || "")
      const homeGoals = apiMatch.goals?.home ?? null
      const awayGoals = apiMatch.goals?.away ?? null
      const status = apiMatch.fixture?.status?.short || ""

      // Keressük meg a DB-ben a megfelelő meccset
      const dbMatch = dbMatches.find((m: any) =>
        m.team1 === homeTeam && m.team2 === awayTeam
      )

      if (!dbMatch) continue

      // Ellenőrizzük hogy változott-e az eredmény
      const scoreChanged = dbMatch.score1 !== homeGoals || dbMatch.score2 !== awayGoals
      const isFinished = ["FT", "AET", "PEN"].includes(status)
      const isLive = ["1H", "2H", "HT", "ET", "BT", "P", "LIVE"].includes(status)

      if (scoreChanged || (dbMatch.is_live && isFinished)) {
        await connection.query(
          `UPDATE matches_ SET score1 = ?, score2 = ?, is_live = ? WHERE match_id = ?`,
          [homeGoals, awayGoals, isLive ? 1 : 0, dbMatch.match_id]
        )
        anyUpdated = true
        console.log(`⚽ Eredmény frissítve: ${homeTeam} ${homeGoals}-${awayGoals} ${awayTeam} ${isFinished ? "(VÉGE)" : "(ÉLŐ)"}`)
      }
    }
  } finally {
    await connection.end()
  }

  // Ha volt változás, broadcast
  if (anyUpdated && io) {
    try {
      const leaderboard = await computeLeaderboard()
      io.emit("leaderboard:update", leaderboard)

      // Meccsek is frissüljenek a klienseken
      const conn2 = await mysql.createConnection(config.database)
      const [matches] = await conn2.query(
        `SELECT match_id, group_name, team1, team2, match_date, stage, score1, score2, is_live
         FROM matches_ ORDER BY match_date`
      )
      await conn2.end()
      io.emit("matches:update", matches)

      console.log("📡 Broadcast elküldve (automatikus frissítés)")
    } catch (e) {
      console.error("Broadcast hiba:", e)
    }
  }
}