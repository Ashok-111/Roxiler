// backend/src/routes/userRoutes.js
const express = require("express");
const router = express.Router();
const userCtrl = require("../controllers/userController");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

/*
  Routes for user management:
  - Admin can create, list, and view users
  - Any logged-in user can update their own password
*/

// Admin: add a new user (ADMIN / USER / STORE_OWNER)
router.post("/", protect, isAdmin, userCtrl.createUserByAdmin);

// Admin: fetch all users with optional filters
router.get("/", protect, isAdmin, userCtrl.getAllUsersByAdmin);

// Admin: fetch details of a single user by ID
router.get("/:id", protect, isAdmin, userCtrl.getUserByIdByAdmin);

// Logged-in user: update own password
router.put("/password/change", protect, userCtrl.updateUserPassword);

module.exports = router;
