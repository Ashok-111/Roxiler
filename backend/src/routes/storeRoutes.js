// backend/src/routes/storeRoutes.js
const express = require("express");
const router = express.Router();
const storeCtrl = require("../controllers/storeController");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

/*
  Routes for store-related operations.
  - Admin-only endpoints use both `protect` and `isAdmin`
  - Authenticated users can view stores and post ratings
  - Store owners can fetch their own store dashboard
*/

// Admin: create a store
router.post("/", protect, isAdmin, storeCtrl.createStoreByAdmin);

// Admin: platform metrics for dashboard
router.get("/dashboard-stats", protect, isAdmin, storeCtrl.getDashboardStats);

// Store Owner: fetch dashboard for the store they own
// (requires authentication; controller uses req.user to find the owner's store)
router.get("/my-store", protect, storeCtrl.getStoreOwnerDashboard);

// All authenticated users: list / search stores
router.get("/", protect, storeCtrl.getAllStores);

// Authenticated users: submit or update rating for a specific store
router.post("/:storeId/ratings", protect, storeCtrl.submitOrUpdateRating);

module.exports = router;
