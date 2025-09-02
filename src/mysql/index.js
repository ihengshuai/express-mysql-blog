const mysql = require("mysql2/promise");
const { useAppConfig } = require("../config");

let connection;

async function initDatabase() {
  if (connection) return connection

  const { DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME } = useAppConfig()

  connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASS,
    database: DB_NAME,
  });
};

function useDatabase() {
  if (!connection) throw new Error("Database not initialized")

  return connection
}

module.exports = {
  initDatabase,

  useDatabase,
}
