const dotenv = require('dotenv');

const __isDev__ = process.env.NODE_ENV === 'development'

let config = null

function initAppConfig() {
  if (config) return

  config = dotenv.config({
    path: __isDev__ ? './.env' : './.env.production'
  });
  config = config?.parsed
}

function useAppConfig() {
  initAppConfig()

  if (!config) throw new Error('App config is not initialized')

  const CONFIG = {
    PORT: Number(config.PORT || 3001),

    TOKEN_MAX_AGE: Number(config.TOKEN_MAX_AGE || 30) * 60 * 1000, // 30 minutes
    APP_SECRET: config.APP_SECRET || 'secret',
    TOKEN_COOKIE_KEY: config.TOKEN_COOKIE_KEY || '__ut',

    DB_HOST: config.DB_HOST || 'localhost',
    DB_PORT: Number(config.DB_PORT || 3306),
    DB_USER: config.DB_USER || 'root',
    DB_PASS: config.DB_PASS || null,
    DB_NAME: config.DB_NAME
  }

  return CONFIG
}

module.exports = {
  useAppConfig,
}