import { Router } from "express"
import { getLeaderboard } from "./leaderboardController"
import verifyToken from "../middleware/auth"

const router: Router = Router()

router.get("/leaderboard", verifyToken, getLeaderboard)

export default router
