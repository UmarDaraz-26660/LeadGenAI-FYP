import express from "express";
import pool from "../db.js";

const router = express.Router();

/* ===============================
   CREATE SEQUENCE + SAVE LEADS
================================ */
router.post("/", async (req, res) => {
  const { name, subject, body, senderEmail, leads } = req.body;

  if (!name || !subject || !body || !senderEmail) {
    return res.status(400).json({ error: "Missing fields" });
  }

  if (!Array.isArray(leads) || leads.length === 0) {
    return res.status(400).json({ error: "No leads provided" });
  }

  try {
    // 1️⃣ Create sequence
    const sequenceResult = await pool.query(
      `INSERT INTO sequences (user_email, name, subject, body)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [senderEmail, name, subject, body]
    );

    const sequence = sequenceResult.rows[0];

    // 2️⃣ Insert leads
    for (const lead of leads) {
      await pool.query(
        `INSERT INTO sequence_leads 
         (sequence_id, company_name, email)
         VALUES ($1,$2,$3)`,
        [
          sequence.id,
          lead.company_name || "",
          lead.email || "",
        ]
      );
    }

    // 3️⃣ Fake report (for now)
    const report = {
      name,
      total: leads.length,
      sent: 0,
      opened: 0,
      clicked: 0,
    };

    res.json({
      success: true,
      report,
    });

  } catch (err) {
    console.error("Sequence error:", err.message);
    res.status(500).json({ error: "Failed to create sequence" });
  }
});





router.get("/report/:id", async (req, res) => {
  const id = req.params.id;

  const result = await pool.query(`
    SELECT 
      COUNT(*) FILTER (WHERE status='sent') AS sent,
      COUNT(*) FILTER (WHERE status='failed') AS failed,
      COUNT(*) FILTER (WHERE status='pending') AS pending
    FROM sequence_leads
    WHERE sequence_id=$1
  `, [id]);

  res.json(result.rows[0]);
});
export default router;
