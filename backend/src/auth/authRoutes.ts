import { Router } from "express"
import { login, register, logout } from "./authController"

const router: Router = Router()

router.post("/auth/login", login)
router.post("/auth/register", register)
router.post("/auth/logout", logout)

export default router
