const jwt = require("jsonwebtoken");
const { BaseController } = require("../../helper/base.controller");
const { ClientError } = require("../../helper/error");
const { useDatabase } = require("../../mysql");
const { useAppConfig } = require("../../config");

const db = useDatabase();
const { TOKEN_MAX_AGE, APP_SECRET, TOKEN_COOKIE_KEY } = useAppConfig()


class UserController extends BaseController {
  BASE_URL = "/api/users";
  ROUTES = {
    "post|/login": this.login,
    "post|/register": this.register,
  }

  /** 登录 */
  async login(req, res,) {
    const payload = req.body

    const [[user]] = await db.query("SELECT * FROM user WHERE username = ?", [payload.username]) || [[]]

    if (!user || (user && user.password !== payload.password)) throw new Error("Invalid username or password")

    const token = await jwt.sign({id: user.id, username: user.username}, APP_SECRET, { expiresIn: TOKEN_MAX_AGE })

    res.cookie(TOKEN_COOKIE_KEY, token, { maxAge: TOKEN_MAX_AGE, httpOnly: true })

    return true
  }

  /** 注册 */
  async register(req) {
    const payload = req.body

    if (!payload.username || !payload.password) {
      throw new ClientError("Invalid username or password")
    }

    const [results] = await db.query("SELECT * FROM user WHERE username = ?", [payload.username])

    if (results.length > 0) {
      throw new ClientError("Username already exists")
    }

    const [insertResult] = await db.query("INSERT INTO user (username, password) VALUES (?, ?)", [payload.username, payload.password])

    if (!insertResult?.affectedRows) throw new ClientError("Register failed")

    return true
  }
}

module.exports = UserController;