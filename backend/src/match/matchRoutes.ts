import { Router } from "express"
import { getMatches, addMatch, updateScore, deleteMatch } from "./matchController"
import verifyToken, { verifyAdmin } from "../middleware/auth"

const router: Router = Router()

router.get("/matches", verifyToken, getMatches)
router.post("/matches", verifyAdmin, addMatch)
router.put("/matches/:id/score", verifyAdmin, updateScore)
router.delete("/matches/:id", verifyAdmin, deleteMatch)

export default router
