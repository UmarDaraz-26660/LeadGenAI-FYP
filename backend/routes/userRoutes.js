import express from "express";
import pool from "../db.js";

const router = express.Router();

const upsertUser = async (req, res) => {
  const { auth0_id, sub, name, email, picture } = req.body || {};
  const resolvedAuth0Id = auth0_id || sub || null;

  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "Valid email is required" });
  }

  // Don't overwrite a user's saved display name with a raw email address
  const safeName = name && !String(name).includes("@") ? String(name).trim() : null;

  try {
    const result = await pool.query(
      `
      INSERT INTO users (auth0_id, name, email, picture, updated_at)
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (email)
      DO UPDATE SET
        auth0_id = COALESCE(EXCLUDED.auth0_id, users.auth0_id),
        name = COALESCE(users.name, EXCLUDED.name),
        picture = COALESCE(EXCLUDED.picture, users.picture),
        updated_at = NOW()
      RETURNING id, auth0_id, name, email, picture, created_at, updated_at
      `,
      [resolvedAuth0Id, safeName, email.trim().toLowerCase(), picture || null]
    );

    return res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error("❌ Save user error:", err.message);
    return res.status(500).json({ error: "Failed to save user" });
  }
};

router.post("/users", upsertUser);
router.post("/users/save", upsertUser);

// GET USER PROFILE BY EMAIL
router.get("/users/:email", async (req, res) => {
  const email = String(req.params.email || "").trim().toLowerCase();
  if (!email) return res.status(400).json({ error: "Email required" });

  try {
    const result = await pool.query(
      "SELECT id, auth0_id, name, email, picture FROM users WHERE LOWER(email) = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({ exists: false, user: null });
    }

    return res.json({ exists: true, user: result.rows[0] });
  } catch (err) {
    console.error("❌ Fetch user profile error:", err.message);
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// UPDATE USER DISPLAY NAME
router.put("/users/profile", async (req, res) => {
  const { email, name } = req.body || {};

  if (!email || !name?.trim()) {
    return res.status(400).json({ error: "Email and display name are required" });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO users (email, name, updated_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (email)
      DO UPDATE SET
        name = EXCLUDED.name,
        updated_at = NOW()
      RETURNING id, auth0_id, name, email, picture
      `,
      [email.trim().toLowerCase(), name.trim()]
    );

    return res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error("❌ Update profile error:", err.message);
    return res.status(500).json({ error: "Failed to update display name" });
  }
});

export default router;
