// backend/src/config/db.js
const mysql = require("mysql2");

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "test_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Check initial connection
pool.getConnection((err, conn) => {
  if (err) {
    console.error("❌ Error connecting to MySQL:", err.message);
    if (err.code === "ECONNREFUSED") {
      console.error("⚠️ Database connection was refused.");
    }
    if (err.code === "ER_ACCESS_DENIED_ERROR") {
      console.error("⚠️ Invalid DB credentials (username/password).");
    }
    if (err.code === "ENOTFOUND") {
      console.error("⚠️ Database host not found.");
    }
    process.exit(1); // Exit if DB connection fails
  } else {
    console.log("✅ Successfully connected to MySQL database.");
    conn.release();
  }
});

// Export promise-based pool for async/await
module.exports = pool.promise();
