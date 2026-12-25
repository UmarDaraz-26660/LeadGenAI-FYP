import express from "express";
import nodemailer from "nodemailer";
import pool from "../db.js";
import { decryptSecret } from "../utils/crypto.js";
import { getGmailApiSender } from "./gmailRoutes.js";

const router = express.Router();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MIN_DELAY_SEC = 10;
const MAX_DELAY_SEC = 120;
const MAX_BATCH_SIZE = 100;

const cleanEmailList = (emails) => {
  const seen = new Set();
  const list = [];
  for (const raw of emails) {
    const cleaned = String(raw || "")
      .replace(/^["'`(<[\s]+|["'`>)\]\s]+$/g, "")
      .toLowerCase();
    if (cleaned.includes("@") && cleaned.includes(".") && !seen.has(cleaned)) {
      seen.add(cleaned);
      list.push(cleaned);
    }
  }
  return list;
};

/**
 * Prefers Gmail API over HTTPS (port 443 — works on Render & campus Wi-Fi).
 * Falls back to user's saved SMTP settings if Gmail API is not connected.
 */
const resolveEmailSender = async (user_email) => {
  // 1) Try Gmail API (HTTPS port 443)
  const gmailSender = await getGmailApiSender(user_email);
  if (gmailSender) return gmailSender;

  // 2) Fallback to SMTP
  const result = await pool.query(
    "SELECT * FROM email_settings WHERE user_email = $1",
    [user_email]
  );

  if (result.rows.length === 0) {
    const err = new Error(
      "No email account connected. Connect Gmail (recommended) or configure SMTP in Settings first."
    );
    err.status = 400;
    throw err;
  }

  const smtp = result.rows[0];
  const port = Number(smtp.smtp_port) || 587;
  const decryptedPass = decryptSecret(smtp.smtp_pass);

  const transporter = nodemailer.createTransport({
    host: smtp.smtp_host,
    port,
    secure: port === 465,
    connectionTimeout: 10000,
    auth: {
      user: smtp.smtp_user,
      pass: decryptedPass,
    },
  });

  try {
    await transporter.verify();
  } catch (verifyErr) {
    const err = new Error(
      `SMTP connection failed (${verifyErr.message}). Connect Gmail in Settings to send over HTTPS (port 443) without SMTP port blocks.`
    );
    err.status = 400;
    throw err;
  }

  return {
    provider: "smtp",
    from: smtp.smtp_user,
    sendOne: async ({ to, subject, text }) => {
      await transporter.sendMail({
        from: smtp.smtp_user,
        to,
        subject,
        text,
      });
    },
  };
};

// SEND SINGLE TEST EMAIL TO USER
router.post("/send-test-email", async (req, res) => {
  const { user_email, subject, message, to } = req.body || {};

  if (!user_email) {
    return res.status(400).json({ error: "user_email is required" });
  }

  const target = (to || user_email).trim();

  try {
    const sender = await resolveEmailSender(user_email);

    await sender.sendOne({
      to: target,
      subject: subject?.trim()
        ? `[TEST] ${subject.trim()}`
        : "[TEST] LeadGen AI Email Verification",
      text:
        message?.trim() ||
        `This is a test email from LeadGen AI sent via ${
          sender.provider === "gmail_api" ? "Gmail API (HTTPS 443)" : "SMTP"
        }. Your email setup is working properly!`,
    });

    return res.json({ success: true, to: target, provider: sender.provider });
  } catch (err) {
    console.error("❌ Test email error:", err.message);
    return res.status(err.status || 500).json({ error: err.message || "Test email failed" });
  }
});

// SEND EMAIL SEQUENCE
router.post("/send-sequence", async (req, res) => {
  const { user_email, subject, message, emails, delay = MIN_DELAY_SEC } = req.body || {};

  if (!user_email || !subject?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "user_email, subject, and message are required" });
  }

  if (!Array.isArray(emails) || emails.length === 0) {
    return res.status(400).json({ error: "At least one recipient email is required" });
  }

  const cleanEmails = cleanEmailList(emails);
  if (cleanEmails.length === 0) {
    return res.status(400).json({ error: "No valid recipient email addresses provided" });
  }

  if (cleanEmails.length > MAX_BATCH_SIZE) {
    return res.status(400).json({
      error: `Maximum ${MAX_BATCH_SIZE} recipients allowed per campaign batch to protect your email reputation.`,
    });
  }

  const safeDelaySec = Math.min(Math.max(Number(delay) || MIN_DELAY_SEC, MIN_DELAY_SEC), MAX_DELAY_SEC);

  try {
    const sender = await resolveEmailSender(user_email);

    let sent = 0;
    let failed = 0;
    const details = [];

    for (let i = 0; i < cleanEmails.length; i++) {
      const recipient = cleanEmails[i];
      try {
        await sender.sendOne({
          to: recipient,
          subject: subject.trim(),
          text: message,
        });
        sent++;
        details.push({ email: recipient, status: "sent" });
      } catch (sendErr) {
        failed++;
        details.push({ email: recipient, status: "failed", error: sendErr.message });
        console.warn(`❌ Failed to send to ${recipient}:`, sendErr.message);
      }

      if (i !== cleanEmails.length - 1) {
        const jitterMs = Math.floor(Math.random() * 3000);
        await wait(safeDelaySec * 1000 + jitterMs);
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
      provider: sender.provider,
      report: {
        total: cleanEmails.length,
        sent,
        failed,
        details,
      },
    });
  } catch (err) {
    console.error("❌ Sequence send error:", err.message);
    return res.status(err.status || 500).json({ error: err.message || "Sending failed" });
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
