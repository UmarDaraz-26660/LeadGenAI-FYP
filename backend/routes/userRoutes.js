import express from "express";
import pool from "../db.js";

const router = express.Router();

const upsertUser = async (req, res) => {
  const { auth0_id, sub, name, email, picture } = req.body || {};
  const resolvedAuth0Id = auth0_id || sub || null;

  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "Valid email is required" });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO users (auth0_id, name, email, picture, updated_at)
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (email)
      DO UPDATE SET
        auth0_id = COALESCE(EXCLUDED.auth0_id, users.auth0_id),
        name = COALESCE(EXCLUDED.name, users.name),
        picture = COALESCE(EXCLUDED.picture, users.picture),
        updated_at = NOW()
      RETURNING id, auth0_id, name, email, picture, created_at, updated_at
      `,
      [resolvedAuth0Id, name || null, email.trim().toLowerCase(), picture || null]
    );

    return res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error("❌ Save user error:", err.message);
    return res.status(500).json({ error: "Failed to save user" });
  }
};

router.post("/users", upsertUser);
router.post("/users/save", upsertUser);

export default router;
