const fs = require('fs');
const path = require('path');

async function initRouter(app) {
  const controllerPath = path.resolve(__dirname, 'module')
  await generateRouter(app, controllerPath)

  app.use((req, res) => {
    if (req.url.startsWith('/api')) { 
      res.json({
        code: 404,
        message: 'Not Found'
      })
    } else {
      res.render('error', { user: {}, req, error: '页面找不到了' })
    }
  })
}

async function generateRouter(app, controllerPath) {
  const res = await fs.readdirSync(controllerPath) || []

  while (res.length) {
    const file = res.shift()

    const filePath = path.join(controllerPath, file)
    const stat = await fs.statSync(filePath)

    if (stat.isDirectory()) {
      await generateRouter(app, filePath)
    } else if (file.endsWith('.controller.js')) {
      let controller  = require(filePath)
      controller = controller.instance

      controller.routes.routes.forEach(route => {
        const { method, path, handler } = route
        app[method](path, async (...args) => {
          await controller.handler(handler, ...args)
        })
      })
    }
  }
}

module.exports = {
  initRouter
}