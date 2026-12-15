import express from "express";
import pool from "../db.js";
import { Parser } from "json2csv";

const router = express.Router();


router.get("/leads/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM leads WHERE user_email=$1 ORDER BY id DESC",
      [email]
    );

    res.json({ leads: result.rows });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch leads" });
  }
});


export default router;