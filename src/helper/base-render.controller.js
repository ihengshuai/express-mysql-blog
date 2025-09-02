const { BaseController } = require("./base.controller");


class BaseRenderController extends BaseController{
  async handler(handler, req, res, ...args) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')

    const render = res.render

    const token = await this.getUserToken(req)

    res.render = (template, options = {}) => {
      render.call(res, template, {
        ...options,
        user: {
          logged: !!token,
          ...(token || {})
        },
        req
      })

    }

    try {
      await handler.call(this, req, res, ...args);
    } catch (error) {
      console.log("error....", error)
      res.render('error', { user: {}, error: error.message })
    }
  }
}

module.exports = {
  BaseRenderController
}