require("dotenv").config();
const mysql = require("mysql2/promise");
const options = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Close connections after a minute idle (by default they are kept forever), before the
  // network silently drops them and the next query on one times out.
  maxIdle: 0,
  namedPlaceholders: true,
  // Hosted databases such as TiDB Cloud only accept encrypted connections.
  ...(process.env.DB_SSL === "true" && {
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  }),
};
const pool = mysql.createPool(options);
module.exports = { pool, options };
