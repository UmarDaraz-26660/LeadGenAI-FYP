


import express from "express";
import pool from "../db.js";

const router = express.Router();

router.get("/leads", async (req, res) => {
  try {
    const {
      email,
      category,
      location,
      page = 1,
      limit = 20,
    } = req.query;

    if (!email) {
      return res.status(400).json({
        error: "Email required",
      });
    }

    const offset = (page - 1) * limit;

    let query = `
      SELECT
        id,
        company_name AS "companyName",
        company_email AS "email",
        website,
        phone
      FROM leads
      WHERE user_email = $1
    `;

    const values = [email];

    if (category) {
      query += ` AND LOWER(category) = LOWER($${values.length + 1})`;
      values.push(category);
    }

    if (location) {
      query += ` AND LOWER(location) = LOWER($${values.length + 1})`;
      values.push(location);
    }

    query += `
      ORDER BY created_at DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `;

    values.push(limit, offset);

    const { rows } = await pool.query(
      query,
      values
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Fetch leads error:", err);
    res.status(500).json({
      error: "Database error",
    });
  }
});

export default router;

