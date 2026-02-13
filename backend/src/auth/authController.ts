import mysql from "mysql2/promise"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import config from "../config/config"

export const login = async (req: any, res: any) => {
  const { name, password } = req.body

  if (!(name && password)) {
    return res.status(400).send({ error: "Név és jelszó kötelező!" })
  }

  const connection = await mysql.createConnection(config.database)
  try {
    const [rows] = (await connection.query(
      `SELECT user_id AS id, name, password, is_admin AS isAdmin
       FROM users WHERE LOWER(name) = LOWER(?)`,
      [name.trim()]
    )) as Array<any>

    if (rows.length === 0) {
      return res.status(401).send({ error: "Hibás név vagy jelszó!" })
    }

    const user = rows[0]
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).send({ error: "Hibás név vagy jelszó!" })
    }

    if (!config.jwtSecret) {
      return res.status(400).send({ error: "Hiba a titkos kulcsnál!" })
    }

    const token = jwt.sign(
      { id: user.id, isAdmin: !!user.isAdmin, name: user.name },
      config.jwtSecret,
      { expiresIn: "24h" }
    )

    res.status(200).send({
      token,
      user: { id: user.id, name: user.name, isAdmin: !!user.isAdmin }
    })
  } catch (e) {
    console.log(e)
    res.status(500).send({ error: "Szerver hiba a bejelentkezéskor!" })
  } finally {
    await connection.end()
  }
}

export const register = async (req: any, res: any) => {
  const { name, password } = req.body

  if (!(name?.trim() && password?.trim())) {
    return res.status(400).send({ error: "Név és jelszó kötelező!" })
  }

  const connection = await mysql.createConnection(config.database)
  try {
    const [existing] = (await connection.query(
      `SELECT user_id FROM users WHERE LOWER(name) = LOWER(?)`,
      [name.trim()]
    )) as any[]

    if (existing.length > 0) {
      return res.status(409).send({ error: "Ez a név már foglalt!" })
    }

    const hash = await bcrypt.hash(password, 10)
    const [result] = (await connection.query(
      `INSERT INTO users (name, password, is_admin) VALUES (?, ?, 0)`,
      [name.trim(), hash]
    )) as any

    return res.status(201).send({ message: "Sikeres regisztráció!" })
  } catch (err) {
    console.error(err)
    return res.status(500).send({ error: "Szerver hiba regisztrációkor" })
  } finally {
    await connection.end()
  }
}

export const logout = async (_req: any, res: any) => {
  res.status(200).send({ message: "Sikeres kijelentkezés" })
}
