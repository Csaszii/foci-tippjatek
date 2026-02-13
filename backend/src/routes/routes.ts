import { Router } from "express"

const router: Router = Router()

router.get("/", (_req, res) => {
  res.send("VB Tippjáték backend fut ⚽")
})

export default router
