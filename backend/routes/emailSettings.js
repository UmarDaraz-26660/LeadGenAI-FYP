import express from "express";
import pool from "../db.js";

const router = express.Router();

// SAVE SMTP SETTINGS
router.post("/email-settings", async (req, res) => {
  const { user_email, smtp_host, smtp_port, smtp_user, smtp_pass } = req.body;

  try {
    await pool.query(
      `
      INSERT INTO email_settings (user_email, smtp_host, smtp_port, smtp_user, smtp_pass)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (user_email)
      DO UPDATE SET
        smtp_host = EXCLUDED.smtp_host,
        smtp_port = EXCLUDED.smtp_port,
        smtp_user = EXCLUDED.smtp_user,
        smtp_pass = EXCLUDED.smtp_pass
      `,
      [user_email, smtp_host, smtp_port, smtp_user, smtp_pass]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save SMTP" });
  }
});

// GET SMTP SETTINGS
router.get("/email-settings/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM email_settings WHERE user_email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({ exists: false });
    }

    res.json({
      exists: true,
      data: result.rows[0],
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch SMTP" });
  }
});

export default router;