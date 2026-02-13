import { Router } from "express"
import { getUsers } from "./userController"
import { verifyAdmin } from "../middleware/auth"

const router: Router = Router()

router.get("/users", verifyAdmin, getUsers)

export default router
