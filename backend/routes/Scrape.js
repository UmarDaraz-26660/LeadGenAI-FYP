import express from "express";
import axios from "axios";
import pool from "../db.js";

const router = express.Router();

const BLOCKED_DOMAINS = [
  "sentry.io",
  "wixpress.com",
  "example.com",
  "googleapis.com",
  "schema.org",
  "w3.org",
  "facebook.com",
  "twitter.com",
  "instagram.com",
  "cloudflare.com",
];

const BLOCKED_KEYWORDS = [
  "noreply",
  "no-reply",
  "donotreply",
  "example",
  "test@",
  "sentry",
  "webpack",
  "bootstrap",
];

const getEmailFromWebsite = async (website) => {
  if (!website) return null;

  try {
    const normalizedUrl = website.startsWith("http") ? website : `https://${website}`;
    let websiteDomain = "";
    try {
      websiteDomain = new URL(normalizedUrl).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      websiteDomain = "";
    }

    const { data: html } = await axios.get(normalizedUrl, {
      timeout: 6000,
      maxContentLength: 2 * 1024 * 1024,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (typeof html !== "string") return null;

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const matches = html.match(emailRegex);
    if (!matches) return null;

    const uniqueEmails = [...new Set(matches.map((e) => e.toLowerCase()))].filter((email) => {
      if (/\.(png|jpg|jpeg|gif|svg|webp|css|js|woff|woff2)$/i.test(email)) return false;
      if (BLOCKED_DOMAINS.some((d) => email.includes(d))) return false;
      if (BLOCKED_KEYWORDS.some((k) => email.includes(k))) return false;
      return true;
    });

    if (uniqueEmails.length === 0) return null;

    if (websiteDomain) {
      const rootName = websiteDomain.split(".")[0];
      const domainMatch = uniqueEmails.find((e) => e.includes(rootName));
      if (domainMatch) return domainMatch;
    }

    return uniqueEmails[0];
  } catch {
    return null;
  }
};

router.post("/scrape", async (req, res) => {
  const { email, category, location = "" } = req.body || {};

  if (!email || !category?.trim()) {
    return res.status(400).json({
      success: false,
      error: "Email and category are required",
    });
  }

  if (!process.env.SERP_API_KEY) {
    return res.status(500).json({
      success: false,
      error: "SERP_API_KEY is not configured on the server",
    });
  }

  try {
    const searchQuery = `${category.trim()} ${location.trim()}`.trim();

    const response = await axios.get("https://serpapi.com/search.json", {
      timeout: 15000,
      params: {
        engine: "google_maps",
        q: searchQuery,
        type: "search",
        api_key: process.env.SERP_API_KEY,
      },
    });

    const places = (response.data.local_results || []).slice(0, 10);

    if (places.length === 0) {
      return res.json({
        success: true,
        count: 0,
        leads: [],
      });
    }

    // Extract emails from all websites concurrently instead of sequentially
    const emailResults = await Promise.allSettled(
      places.map((place) => getEmailFromWebsite(place.website || ""))
    );

    const savedLeads = [];

    for (let i = 0; i < places.length; i++) {
      const place = places[i];
      const companyName = place.title || "";
      const website = place.website || "";
      const phone = place.phone || "";
      const companyEmail =
        emailResults[i].status === "fulfilled" ? emailResults[i].value : null;

      if (!companyName) continue;

      const duplicateCheck = await pool.query(
        "SELECT id FROM leads WHERE user_email = $1 AND company_name = $2",
        [email, companyName]
      );

      if (duplicateCheck.rows.length > 0) continue;

      const result = await pool.query(
        `INSERT INTO leads
          (user_email, category, location, company_name, company_email, website, phone)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          email,
          category.trim(),
          location.trim(),
          companyName,
          companyEmail,
          website,
          phone,
        ]
      );

      savedLeads.push(result.rows[0]);
    }

    return res.json({
      success: true,
      count: savedLeads.length,
      leads: savedLeads,
    });
  } catch (error) {
    console.error("❌ SERP API ERROR:", error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      error: "Scraping failed",
    });
  }
});

export default router;
