import jwt from "jsonwebtoken"
import config from "../config/config"

const verifyToken = (req: any, res: any, next: any) => {
  const token =
    req.body?.token || req.query?.token || req.headers?.["x-access-token"]

  if (!token) {
    return res.status(403).send("Token szükséges")
  }

  try {
    if (!config.jwtSecret) {
      return res.status(403).send("Hiba van a titkos kulccsal")
    }
    const decodedToken = jwt.verify(token, config.jwtSecret)
    req.user = decodedToken
    return next()
  } catch (e) {
    console.log(e)
  }
  res.status(401).send("Az auth nem sikerült!")
}

export const verifyAdmin = (req: any, res: any, next: any) => {
  verifyToken(req, res, () => {
    if (!req.user?.isAdmin) {
      return res.status(403).send({ error: "Nincs admin jogosultságod!" })
    }
    next()
  })
}

export default verifyToken
