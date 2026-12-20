import express from "express";
import nodemailer from "nodemailer";
import pool from "../db.js";
import { decryptSecret } from "../utils/crypto.js";

const router = express.Router();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// SEND EMAIL SEQUENCE USING USER'S SAVED SMTP
router.post("/send-sequence", async (req, res) => {
  const { user_email, subject, message, emails, delay = 5 } = req.body || {};

  if (!user_email || !subject?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "user_email, subject, and message are required" });
  }

  if (!Array.isArray(emails) || emails.length === 0) {
    return res.status(400).json({ error: "At least one recipient email is required" });
  }

  const cleanEmails = [...new Set(emails.map((e) => String(e).trim()).filter((e) => e.includes("@")))];
  if (cleanEmails.length === 0) {
    return res.status(400).json({ error: "No valid recipient email addresses provided" });
  }

  const safeDelaySec = Math.min(Math.max(Number(delay) || 0, 0), 60);

  try {
    const result = await pool.query(
      "SELECT * FROM email_settings WHERE user_email = $1",
      [user_email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "SMTP not configured. Please update Settings first." });
    }

    const smtp = result.rows[0];
    const port = Number(smtp.smtp_port) || 587;
    const decryptedPass = decryptSecret(smtp.smtp_pass);

    const transporter = nodemailer.createTransport({
      host: smtp.smtp_host,
      port,
      secure: port === 465,
      auth: {
        user: smtp.smtp_user,
        pass: decryptedPass,
      },
    });

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < cleanEmails.length; i++) {
      try {
        await transporter.sendMail({
          from: smtp.smtp_user,
          to: cleanEmails[i],
          subject: subject.trim(),
          text: message,
        });
        sent++;
      } catch (sendErr) {
        failed++;
        console.warn(`❌ Failed to send to ${cleanEmails[i]}:`, sendErr.message);
      }

      if (i !== cleanEmails.length - 1 && safeDelaySec > 0) {
        await wait(safeDelaySec * 1000);
      }
    }

    await pool.query(
      `
      INSERT INTO campaigns (user_email, subject, message, total_emails, sent, failed)
      VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [user_email, subject.trim(), message, cleanEmails.length, sent, failed]
    );

    return res.json({
      report: {
        total: cleanEmails.length,
        sent,
        failed,
      },
    });
  } catch (err) {
    console.error("❌ Sequence send error:", err.message);
    return res.status(500).json({ error: "Sending failed" });
  }
});

// GET USER CAMPAIGNS
router.get("/campaigns/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM campaigns WHERE user_email = $1 ORDER BY created_at DESC",
      [email]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error("❌ Fetch campaigns error:", err.message);
    return res.status(500).json({ error: "Failed to fetch campaigns" });
  }
});

export default router;
