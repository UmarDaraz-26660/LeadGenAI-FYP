import express from "express";
import axios from "axios";
import pool from "../db.js";

const router = express.Router();

const PLATFORM_CONFIG = {
  instagram: {
    limit: 18,
    queryHint: "instagram",
    suffixes: ["reels", "daily", "community", "inspiration", "tips", "vibes"],
    platformTags: ["#InstaReels", "#ExplorePage", "#ReelsDaily"],
  },
  tiktok: {
    limit: 12,
    queryHint: "tiktok",
    suffixes: ["tok", "hacks", "tips", "trend", "challenge"],
    platformTags: ["#TikTokTips", "#ForYouPage", "#FYP", "#LearnOnTikTok"],
  },
  youtube: {
    limit: 15,
    queryHint: "youtube",
    isYouTube: true,
    suffixes: ["tutorial", "guide", "explained", "tips", "course", "2026"],
    platformTags: ["#YouTubeShorts", "#HowTo", "#Tutorial"],
  },
  linkedin: {
    limit: 6,
    queryHint: "b2b strategy",
    suffixes: ["strategy", "insights", "leadership", "growth"],
    platformTags: ["#Leadership", "#BusinessGrowth"],
  },
  twitter: {
    limit: 5,
    queryHint: "trends",
    suffixes: ["news", "trends", "tips"],
    platformTags: ["#Trending"],
  },
};

const toHashtag = (phrase) => {
  const cleaned = String(phrase || "")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (cleaned.length === 0) return "";
  const joined = cleaned
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");

  if (joined.length < 2 || joined.length > 34) return "";
  return `#${joined}`;
};

const fetchSuggestQueries = async (query, isYouTube = false) => {
  try {
    const params = { client: "firefox", q: query };
    if (isYouTube) params.ds = "yt";

    const { data } = await axios.get("https://suggestqueries.google.com/complete/search", {
      params,
      timeout: 4500,
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    if (Array.isArray(data) && Array.isArray(data[1])) {
      return data[1].map((q) => String(q));
    }
    return [];
  } catch {
    return [];
  }
};

const fetchDatamuseRelated = async (query) => {
  try {
    const { data } = await axios.get("https://api.datamuse.com/words", {
      params: { ml: query, max: 12 },
      timeout: 4000,
    });
    if (Array.isArray(data)) {
      return data.map((item) => item.word).filter(Boolean);
    }
    return [];
  } catch {
    return [];
  }
};

const buildPlatformTopicTags = (title, cfg) => {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const raw = [];
  if (words.length > 0) {
    const core = words.slice(0, 2).join(" ");
    cfg.suffixes.forEach((suf) => raw.push(`${core} ${suf}`));
    words.forEach((w) => raw.push(w));
  }

  return [...raw.map(toHashtag).filter(Boolean), ...(cfg.platformTags || [])];
};

// GENERATE HASHTAGS
router.post("/", async (req, res) => {
  const { title, email, platform = "instagram" } = req.body || {};

  if (!title?.trim() || !email) {
    return res.status(400).json({
      message: "Title and email are required",
    });
  }

  const cleanTitle = title.trim();
  const platformKey = PLATFORM_CONFIG[platform] ? platform : "instagram";
  const cfg = PLATFORM_CONFIG[platformKey];
  const isYouTube = Boolean(cfg.isYouTube);

  // Query both base topic and platform-flavored topic for genuinely distinct platform results
  const [baseSuggest, platformSuggest, relatedRes] = await Promise.allSettled([
    fetchSuggestQueries(cleanTitle, isYouTube),
    fetchSuggestQueries(`${cleanTitle} ${cfg.queryHint}`, isYouTube),
    fetchDatamuseRelated(cleanTitle),
  ]);

  const basePhrases = baseSuggest.status === "fulfilled" ? baseSuggest.value : [];
  const platformPhrases = platformSuggest.status === "fulfilled" ? platformSuggest.value : [];
  const relatedWords = relatedRes.status === "fulfilled" ? relatedRes.value : [];

  let source = "smart-local";
  if (basePhrases.length > 0 || platformPhrases.length > 0) {
    source = isYouTube ? "youtube-suggest" : "google-suggest";
  } else if (relatedWords.length > 0) {
    source = "datamuse";
  }

  const platformTopicTags = buildPlatformTopicTags(cleanTitle, cfg);

  const combined = [
    toHashtag(cleanTitle),
    ...platformTopicTags.slice(0, 3),
    ...platformPhrases.map(toHashtag),
    ...basePhrases.map(toHashtag),
    ...relatedWords.map(toHashtag),
    ...platformTopicTags.slice(3),
  ].filter(Boolean);

  // Deduplicate case-insensitively and enforce exact platform limit
  const seen = new Set();
  const hashtags = [];
  for (const tag of combined) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      hashtags.push(tag);
    }
    if (hashtags.length >= cfg.limit) break;
  }

  try {
    const result = await pool.query(
      `INSERT INTO hashtag_search_logs (email, title, hashtags, source)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [email, cleanTitle, hashtags, source]
    );

    return res.json({
      success: true,
      title: cleanTitle,
      platform: platformKey,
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

// GET RECENT HASHTAG HISTORY FOR USER
router.get("/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, title, hashtags, source, created_at
       FROM hashtag_search_logs
       WHERE email = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [email]
    );

    return res.json({ history: result.rows });
  } catch (err) {
    console.error("❌ Fetch hashtag history error:", err.message);
    return res.status(500).json({ error: "Failed to fetch hashtag history" });
  }
});

export default router;
