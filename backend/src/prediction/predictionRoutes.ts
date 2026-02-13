import { Router } from "express"
import { submitPrediction, getMyPredictions } from "./predictionController"
import verifyToken from "../middleware/auth"

const router: Router = Router()

router.post("/predictions", verifyToken, submitPrediction)
router.get("/predictions/me", verifyToken, getMyPredictions)

export default router
