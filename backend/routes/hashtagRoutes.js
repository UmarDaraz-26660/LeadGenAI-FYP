import express from "express";
import googleTrends from "google-trends-api";
import pool from "../db.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { title, email } = req.body || {};

  if (!title?.trim() || !email) {
    return res.status(400).json({
      message: "Title and email are required",
    });
  }

  let hashtags = [];
  let source = "google-trends";

  try {
    const results = await googleTrends.relatedQueries({
      keyword: title.trim(),
      geo: "US",
      hl: "en-US",
      timezone: 300,
    });

    if (typeof results !== "string" || results.startsWith("<")) {
      throw new Error("Google returned HTML instead of JSON");
    }

    const parsed = JSON.parse(results);
    const keywords = parsed?.default?.rankedList?.[0]?.rankedKeyword || [];

    if (!keywords.length) {
      throw new Error("No Google Trends data");
    }

    hashtags = keywords
      .slice(0, 15)
      .map((item) => `#${item.query.replace(/[^a-zA-Z0-9]/g, "")}`)
      .filter((tag) => tag.length > 1);
  } catch {
    console.warn("⚠️ Google Trends unavailable → using keyword fallback");
    source = "fallback";

    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2);

    hashtags = [
      ...new Set([
        ...base.map((w) => `#${w}`),
        "#leadgeneration",
        "#b2bmarketing",
        "#digitalmarketing",
        "#growthhacking",
        "#seo",
        "#outreach",
        "#saas",
      ]),
    ].slice(0, 15);
  }

  try {
    const result = await pool.query(
      `INSERT INTO hashtag_search_logs (email, title, hashtags, source)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [email, title.trim(), hashtags, source]
    );

    return res.json({
      success: true,
      title: title.trim(),
      hashtags,
      source,
      log: result.rows[0],
    });
  } catch (dbError) {
    console.error("❌ DB INSERT ERROR:", dbError.message);
    return res.status(500).json({
      message: "Failed to save hashtag search",
    });
  }
});

export default router;
