import express from "express";
import dns from "node:dns/promises";
import pool from "../db.js";

const router = express.Router();

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "10minutemail.com",
  "tempmail.com",
  "guerrillamail.com",
  "yopmail.com",
  "trashmail.com",
  "fakeinbox.com",
  "temp-mail.org",
  "getnada.com",
  "sharklasers.com",
  "dispostable.com",
]);

const isValidFormat = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const hasMXRecord = async (domain) => {
  try {
    const mxRecords = await dns.resolveMx(domain);
    return Array.isArray(mxRecords) && mxRecords.length > 0;
  } catch {
    return false;
  }
};

const evaluateEmail = async (rawEmail) => {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!isValidFormat(email)) return { email, status: "invalid" };

  const domain = email.split("@")[1];
  if (DISPOSABLE_DOMAINS.has(domain)) return { email, status: "disposable" };
  if (!(await hasMXRecord(domain))) return { email, status: "no_mx" };
  if (domain.includes("test") || domain.includes("example")) return { email, status: "risky" };

  return { email, status: "valid" };
};

router.post("/validate-email", async (req, res) => {
  const { email, user_email } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "Email required" });
  }

  try {
    const result = await evaluateEmail(email);

    if (user_email) {
      await pool.query(
        `INSERT INTO email_validation_logs
          (user_email, total, valid, invalid, disposable, no_mx, risky)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user_email,
          1,
          result.status === "valid" ? 1 : 0,
          result.status === "invalid" ? 1 : 0,
          result.status === "disposable" ? 1 : 0,
          result.status === "no_mx" ? 1 : 0,
          result.status === "risky" ? 1 : 0,
        ]
      );
    }

    return res.json(result);
  } catch (err) {
    console.error("❌ Validate email error:", err.message);
    return res.status(500).json({ error: "Email validation failed" });
  }
});

router.post("/validate-bulk", async (req, res) => {
  const { emails, user_email } = req.body || {};

  if (!Array.isArray(emails) || emails.length === 0) {
    return res.status(400).json({ error: "Non-empty emails array required" });
  }

  const stats = {
    total: emails.length,
    valid: 0,
    invalid: 0,
    disposable: 0,
    no_mx: 0,
    risky: 0,
  };

  try {
    const results = await Promise.all(
      emails.map(async (raw) => {
        const resItem = await evaluateEmail(raw);
        stats[resItem.status] = (stats[resItem.status] || 0) + 1;
        return resItem;
      })
    );

    if (user_email) {
      await pool.query(
        `INSERT INTO email_validation_logs
          (user_email, total, valid, invalid, disposable, no_mx, risky)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user_email,
          stats.total,
          stats.valid,
          stats.invalid,
          stats.disposable,
          stats.no_mx,
          stats.risky,
        ]
      );
    }

    return res.json({ results, stats });
  } catch (err) {
    console.error("❌ Bulk validation error:", err.message);
    return res.status(500).json({ error: "Bulk validation failed" });
  }
});

export default router;
