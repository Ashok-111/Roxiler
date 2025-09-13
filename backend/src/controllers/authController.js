// backend/controllers/authController.js
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const { generateToken } = require("../utils/jwtHelper");

// ✅ Register a new user (Normal User role by default)
exports.registerUser = async (req, res) => {
  const { name, email, address, password } = req.body;

  // Basic Validation
  if (!name || !email || !address || !password) {
    return res.status(400).json({ message: "Please enter all fields" });
  }

  try {
    // Check if user already exists
    const [userExists] = await db.query(
      "SELECT email FROM users WHERE email = ?",
      [email]
    );

    if (userExists.length > 0) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user into DB with default role = USER
    const sql =
      "INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)";
    await db.query(sql, [name, email, address, hashedPassword, "USER"]);

    return res
      .status(201)
      .json({ message: "User registered successfully! Please log in." });
  } catch (error) {
    console.error("❌ Error in registerUser:", error.message);
    return res
      .status(500)
      .json({ message: "Server error during registration" });
  }
};

// ✅ Authenticate user & get JWT
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  // Basic Validation
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide email and password" });
  }

  try {
    // Fetch user by email
    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" }); // Don't reveal if email exists
    }

    const user = users[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT
    const token = generateToken(user.id, user.role);

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Error in loginUser:", error.message);
    return res.status(500).json({ message: "Server error during login" });
  }
};
