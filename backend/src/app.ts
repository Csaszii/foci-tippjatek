import express from "express"
import cors from "cors"
import bodyParser from "body-parser"

import rootRouter from "./routes/routes"
import authRouter from "./auth/authRoutes"
import matchRouter from "./match/matchRoutes"
import predictionRouter from "./prediction/predictionRoutes"
import leaderboardRouter from "./leaderboard/leaderboardRoutes"
import userRouter from "./user/userRoutes"

const app = express()

app.use(cors({ origin: "*" }))
app.use(express.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())

app.use("/", rootRouter)
app.use("/", authRouter)
app.use("/", matchRouter)
app.use("/", predictionRouter)
app.use("/", leaderboardRouter)
app.use("/", userRouter)

export default app
