import express from "express";
import pool from "../db.js";

const router = express.Router();

router.get("/dashboard/:email", async (req, res) => {
  const { email } = req.params;

  try {
    // ================= STATS =================

    const leads = await pool.query(
      "SELECT COUNT(*) FROM leads WHERE user_email = $1",
      [email]
    );

    const campaigns = await pool.query(
      "SELECT COUNT(*) FROM campaigns WHERE user_email = $1",
      [email]
    );

    const validations = await pool.query(
      "SELECT COUNT(*) FROM email_validation_logs WHERE user_email = $1",
      [email]
    );

    const hashtags = await pool.query(
      "SELECT COUNT(*) FROM hashtag_search_logs WHERE email = $1",
      [email] // ⚠️ THIS TABLE USES "email"
    );

    // ================= RECENT ACTIVITY =================

    const recentCampaigns = await pool.query(
      `SELECT subject, created_at 
       FROM campaigns 
       WHERE user_email = $1 
       ORDER BY created_at DESC 
       LIMIT 3`,
      [email]
    );

    const recentValidations = await pool.query(
      `SELECT total, created_at 
       FROM email_validation_logs 
       WHERE user_email = $1 
       ORDER BY created_at DESC 
       LIMIT 2`,
      [email]
    );

    const recentLeads = await pool.query(
      `SELECT company_name, created_at 
       FROM leads 
       WHERE user_email = $1 
       ORDER BY created_at DESC 
       LIMIT 2`,
      [email]
    );

    const recentHashtags = await pool.query(
      `SELECT title, created_at 
       FROM hashtag_search_logs 
       WHERE email = $1 
       ORDER BY created_at DESC 
       LIMIT 2`,
      [email]
    );

    // ================= MERGE ACTIVITIES =================

    const activities = [
      ...recentCampaigns.rows.map((r) => ({
        type: "campaign",
        title: `Campaign: ${r.subject}`,
        created_at: r.created_at,
      })),
      ...recentValidations.rows.map((r) => ({
        type: "validation",
        title: `Validated ${r.total} emails`,
        created_at: r.created_at,
      })),
      ...recentLeads.rows.map((r) => ({
        type: "leads",
        title: `Lead added: ${r.company_name}`,
        created_at: r.created_at,
      })),
      ...recentHashtags.rows.map((r) => ({
        type: "hashtag",
        title: `Hashtag search: ${r.title}`,
        created_at: r.created_at,
      })),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    // ================= RESPONSE =================

    res.json({
      stats: {
        totalLeads: Number(leads.rows[0].count),
        campaigns: Number(campaigns.rows[0].count),
        validations: Number(validations.rows[0].count),
        hashtagSearches: Number(hashtags.rows[0].count),
        openRate: "42%", // static for now
      },
      activities,
    });

  } catch (err) {
    console.error("🔥 DASHBOARD ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;