// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");

// DB connection (just importing to initialize)
require("./src/config/db");

// Route imports
const authRouter = require("./src/routes/authRoutes");
const userRouter = require("./src/routes/userRoutes");
const storeRouter = require("./src/routes/storeRoutes");
// const ratingRouter = require('./src/routes/ratingRoutes'); // Future use

const app = express();

// --- Global Middlewares ---
app.use(cors()); // enable cross-origin requests
app.use(express.json()); // parse incoming JSON payloads

// --- Health Check / Root Route ---
app.get("/", (_, res) => {
  res.json({ message: "Store Rating API is up and running 🚀" });
});

// --- API Routes ---
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/stores", storeRouter);
// app.use('/api/ratings', ratingRouter);

// --- Error Handling Middleware ---
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack);
  res
    .status(500)
    .json({ message: "Internal Server Error, please try again later." });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ API server started on http://localhost:${PORT}`);
});

