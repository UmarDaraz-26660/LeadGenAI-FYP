import express from "express";
import pool from "../db.js";
import { Parser } from "json2csv";

const router = express.Router();

// UNIFIED REPORTS ENDPOINT (ALL USER ACTIVITY)
router.get("/reports/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const [leadsRes, campaignsRes, validationsRes, hashtagsRes] = await Promise.all([
      pool.query(
        `SELECT id, company_name, company_email, phone, website, category, location, created_at
         FROM leads
         WHERE user_email = $1
         ORDER BY created_at DESC, id DESC`,
        [email]
      ),
      pool.query(
        `SELECT id, subject, message, total_emails, sent, failed, created_at
         FROM campaigns
         WHERE user_email = $1
         ORDER BY created_at DESC, id DESC`,
        [email]
      ),
      pool.query(
        `SELECT id, total, valid, invalid, disposable, no_mx, risky, created_at
         FROM email_validation_logs
         WHERE user_email = $1
         ORDER BY created_at DESC, id DESC`,
        [email]
      ),
      pool.query(
        `SELECT id, title, hashtags, source, created_at
         FROM hashtag_search_logs
         WHERE email = $1
         ORDER BY created_at DESC, id DESC`,
        [email]
      ),
    ]);

    const leads = leadsRes.rows;
    const campaigns = campaignsRes.rows;
    const validations = validationsRes.rows;
    const hashtags = hashtagsRes.rows;

    const summary = {
      totalLeads: leads.length,
      leadsWithEmail: leads.filter((l) => l.company_email && l.company_email.trim()).length,
      totalCampaigns: campaigns.length,
      totalEmailsSent: campaigns.reduce((acc, c) => acc + Number(c.sent || 0), 0),
      totalEmailsFailed: campaigns.reduce((acc, c) => acc + Number(c.failed || 0), 0),
      totalValidationRuns: validations.length,
      totalEmailsValidated: validations.reduce((acc, v) => acc + Number(v.total || 0), 0),
      totalValidEmails: validations.reduce((acc, v) => acc + Number(v.valid || 0), 0),
      totalHashtagSearches: hashtags.length,
    };

    return res.json({
      summary,
      leads,
      campaigns,
      validations,
      hashtags,
    });
  } catch (err) {
    console.error("❌ Fetch reports error:", err.message);
    return res.status(500).json({ error: "Failed to load activity reports" });
  }
});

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
