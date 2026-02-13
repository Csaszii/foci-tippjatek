import dotenv from "dotenv"
dotenv.config()

class DBConfig {
  constructor() {
    return {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DATABASE,
      charset: "utf8mb4"
    }
  }
}

const config: any = {
  jwtSecret: process.env.JWT_SECRET,
  database: new DBConfig(),
  predictionDeadlineHours: parseInt(process.env.PREDICTION_DEADLINE_HOURS ?? "1"),
  adminPassword: process.env.ADMIN_PASSWORD ?? "admin123"
}

export default config