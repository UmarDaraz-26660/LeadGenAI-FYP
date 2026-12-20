import express from "express";
import pool from "../db.js";
import { encryptSecret } from "../utils/crypto.js";

const router = express.Router();
const MASKED_PASS = "••••••••";

// SAVE / UPDATE SMTP SETTINGS
router.post("/email-settings", async (req, res) => {
  const { user_email, smtp_host, smtp_port, smtp_user, smtp_pass } = req.body || {};

  if (!user_email || !smtp_host || !smtp_user || !smtp_pass) {
    return res.status(400).json({ error: "All SMTP fields are required" });
  }

  const port = Number(smtp_port) || 587;

  try {
    let passToStore = encryptSecret(smtp_pass);

    // If user kept masked placeholder while updating host/port/user, keep existing secret
    if (smtp_pass === MASKED_PASS) {
      const existing = await pool.query(
        "SELECT smtp_pass FROM email_settings WHERE user_email = $1",
        [user_email]
      );
      if (existing.rows.length > 0) {
        passToStore = existing.rows[0].smtp_pass;
      } else {
        return res.status(400).json({ error: "Please enter a valid SMTP password" });
      }
    }

    await pool.query(
      `
      INSERT INTO email_settings (user_email, smtp_host, smtp_port, smtp_user, smtp_pass)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (user_email)
      DO UPDATE SET
        smtp_host = EXCLUDED.smtp_host,
        smtp_port = EXCLUDED.smtp_port,
        smtp_user = EXCLUDED.smtp_user,
        smtp_pass = EXCLUDED.smtp_pass
      `,
      [user_email.trim(), smtp_host.trim(), port, smtp_user.trim(), passToStore]
    );

    return res.json({ success: true });
  } catch (err) {
    console.error("❌ Save SMTP error:", err.message);
    return res.status(500).json({ error: "Failed to save SMTP settings" });
  }
});

// GET SMTP SETTINGS (MASKED PASSWORD)
router.get("/email-settings/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT user_email, smtp_host, smtp_port, smtp_user FROM email_settings WHERE user_email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({ exists: false });
    }

    return res.json({
      exists: true,
      data: {
        ...result.rows[0],
        smtp_pass: MASKED_PASS,
      },
    });
  } catch (err) {
    console.error("❌ Fetch SMTP error:", err.message);
    return res.status(500).json({ error: "Failed to fetch SMTP settings" });
  }
});

export default router;
