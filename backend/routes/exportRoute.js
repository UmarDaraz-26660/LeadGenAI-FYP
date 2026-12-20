import express from "express";
import pool from "../db.js";
import { Parser } from "json2csv";

const router = express.Router();

router.get("/leads/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM leads WHERE user_email = $1 ORDER BY created_at DESC, id DESC",
      [email]
    );

    return res.json({ leads: result.rows });
  } catch (err) {
    console.error("❌ Fetch export leads error:", err.message);
    return res.status(500).json({ error: "Failed to fetch leads" });
  }
});

router.get("/export/:email/csv", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      `SELECT company_name, company_email, phone, website, category, location, created_at
       FROM leads
       WHERE user_email = $1
       ORDER BY created_at DESC, id DESC`,
      [email]
    );

    const parser = new Parser({
      fields: ["company_name", "company_email", "phone", "website", "category", "location", "created_at"],
    });
    const csv = parser.parse(result.rows);

    res.header("Content-Type", "text/csv");
    res.attachment(`leads_${new Date().toISOString().split("T")[0]}.csv`);
    return res.send(csv);
  } catch (err) {
    console.error("❌ CSV export error:", err.message);
    return res.status(500).json({ error: "Failed to export CSV" });
  }
});

export default router;
