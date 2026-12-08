const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "pembayaran",
  user: process.env.DB_USER || "app",
  password: process.env.DB_PASSWORD || "app",
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
