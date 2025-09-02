const jwt = require("jsonwebtoken")
const { useAppConfig } = require("../config");
const { TOKEN_COOKIE_KEY, APP_SECRET } = useAppConfig()
const { BusinessError } = require("./error");

class BaseController {
  static _instance;

  static get instance() {
    if (!this._instance) {
      this._instance = new this();
    }
    return this._instance;
  }

  async getUserToken(req) {
    try {
      const cookie = req.cookies[TOKEN_COOKIE_KEY]
      const token = await jwt.verify(cookie, APP_SECRET)
  
      return token
    } catch (error) {
      return null
    }
  }

  get routes() {
    if (!this.ROUTES) {
      throw new Error("请定义ROUTES");
    }

    const defineKeys = Object.keys(this.ROUTES);

    const routeMap = {};
    const routes = defineKeys.reduce((acc, key) => {
      const [method, path = ""] = key.split("|");
      const route = {
        method,
        path: (this.BASE_URL + path) || '/',
        handler: this.ROUTES[key],
      };
      acc.push(route);
      routeMap[key] = route;

      return acc;
    }, []);

    return {
      routes,
      routeMap,
    };
  }

  async handler(handler, req, res, ...args) {
    try {
      const result = await handler.call(this, req, res, ...args);

      if (result === undefined) return

      const toStr = Object.prototype.toString.call(result);

      if (toStr !== "[object Blob]" || toStr !== "[object File]" || toStr !== "[object ArrayBuffer]" || toStr !== "[object Stream]") {
        res.setHeader("Content-Type", "application/json;charset=utf-8");
        res.json({
          code: 200,
          data: result,
        });
      }
    } catch (error) {
      res.setHeader("Content-Type", "application/json;charset=utf-8");

      if (error instanceof BusinessError) {
        return res.json({
          ...error,
          message: error.message,
          data: null,
        });
      }

      res.json({
        code: 500,
        message: error.message,
        data: null,
      });
    }
  }
}

module.exports = {
  BaseController,
};
