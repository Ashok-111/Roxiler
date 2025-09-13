// backend/controllers/storeController.js
const db = require("../config/db");

// ✅ Admin creates a new store
exports.createStoreByAdmin = async (req, res) => {
  const { name, email, address, owner_id } = req.body;

  if (!name || !email || !address) {
    return res
      .status(400)
      .json({
        message: "Please provide name, email, and address for the store",
      });
  }

  try {
    // Check if owner is valid and has STORE_OWNER role
    if (owner_id) {
      const [users] = await db.query("SELECT role FROM users WHERE id = ?", [
        owner_id,
      ]);
      if (users.length === 0 || users[0].role !== "STORE_OWNER") {
        return res
          .status(400)
          .json({
            message: "Invalid owner ID or the user is not a Store Owner",
          });
      }
    }

    const sql =
      "INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)";
    await db.query(sql, [name, email, address, owner_id || null]);

    return res.status(201).json({ message: "Store created successfully" });
  } catch (error) {
    console.error("❌ Error in createStoreByAdmin:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(400)
        .json({ message: "A store with this email already exists." });
    }

    return res
      .status(500)
      .json({ message: "Server error while creating store" });
  }
};

// ✅ Admin gets dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [[userCount]] = await db.query("SELECT COUNT(*) as total FROM users");
    const [[storeCount]] = await db.query(
      "SELECT COUNT(*) as total FROM stores"
    );
    const [[ratingCount]] = await db.query(
      "SELECT COUNT(*) as total FROM ratings"
    );

    return res.json({
      totalUsers: userCount.total,
      totalStores: storeCount.total,
      totalRatings: ratingCount.total,
    });
  } catch (error) {
    console.error("❌ Error in getDashboardStats:", error.message);
    return res
      .status(500)
      .json({ message: "Server error while fetching dashboard stats" });
  }
};

// ✅ Get all stores (for any logged-in user)
exports.getAllStores = async (req, res) => {
  const { name, address } = req.query;
  const userId = req.user.id; // from auth middleware

  try {
    let sql = `
      SELECT 
        s.id, 
        s.name, 
        s.address,
        s.email,
        AVG(r.rating) AS overallRating,
        (SELECT rating FROM ratings WHERE user_id = ? AND store_id = s.id) AS userSubmittedRating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [userId];

    if (name) {
      sql += " AND s.name LIKE ?";
      params.push(`%${name}%`);
    }
    if (address) {
      sql += " AND s.address LIKE ?";
      params.push(`%${address}%`);
    }

    sql += " GROUP BY s.id ORDER BY s.name ASC";

    const [stores] = await db.query(sql, params);

    const formattedStores = stores.map((store) => ({
      ...store,
      overallRating: store.overallRating
        ? parseFloat(store.overallRating).toFixed(2)
        : "N/A",
      userSubmittedRating: store.userSubmittedRating || null,
    }));

    return res.json(formattedStores);
  } catch (error) {
    console.error("❌ Error in getAllStores:", error.message);
    return res
      .status(500)
      .json({ message: "Server error while fetching stores" });
  }
};

// ✅ User submits or updates a rating for a store
exports.submitOrUpdateRating = async (req, res) => {
  const { storeId } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  if (!rating || rating < 1 || rating > 5) {
    return res
      .status(400)
      .json({ message: "Rating must be a number between 1 and 5" });
  }

  try {
    const sql = `
      INSERT INTO ratings (user_id, store_id, rating) 
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE rating = ?
    `;

    await db.query(sql, [userId, storeId, rating, rating]);

    return res.status(200).json({ message: "Rating submitted successfully" });
  } catch (error) {
    console.error("❌ Error in submitOrUpdateRating:", error.message);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({ message: "Store not found." });
    }

    return res
      .status(500)
      .json({ message: "Server error while submitting rating" });
  }
};

// ✅ Store owner gets their store's dashboard
exports.getStoreOwnerDashboard = async (req, res) => {
  const ownerId = req.user.id;

  try {
    const [stores] = await db.query(
      "SELECT id FROM stores WHERE owner_id = ?",
      [ownerId]
    );

    if (stores.length === 0) {
      return res
        .status(404)
        .json({ message: "You don't have a store assigned to you." });
    }

    const storeId = stores[0].id;

    const [[avgRatingResult]] = await db.query(
      "SELECT AVG(rating) as averageRating FROM ratings WHERE store_id = ?",
      [storeId]
    );
    const averageRating = avgRatingResult.averageRating;

    const [raters] = await db.query(
      `
      SELECT u.name, u.email, r.rating, r.updated_at 
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.updated_at DESC
    `,
      [storeId]
    );

    return res.json({
      averageRating: averageRating
        ? parseFloat(averageRating).toFixed(2)
        : "N/A",
      raters,
    });
  } catch (error) {
    console.error("❌ Error in getStoreOwnerDashboard:", error.message);
    return res
      .status(500)
      .json({ message: "Server error while fetching store dashboard" });
  }
};
