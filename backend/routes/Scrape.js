
// work with moak data 

// import express from "express";
// import pool from "../db.js";

// const router = express.Router();

// router.post("/scrape", async (req, res) => {
//   try {
//     const { email, category, location } = req.body;

//     if (!email || !category) {
//       return res.status(400).json({
//         success: false,
//         error: "Email and category are required",
//       });
//     }

//     const action = "Scraped Leads";
//     const details = `Category: ${category}, Location: ${location || "N/A"}`;

//     const result = await pool.query(
//       `INSERT INTO lead_scraper_logs (email, action, details)
//        VALUES ($1, $2, $3)
//        RETURNING *`,
//       [email, action, details]
//     );

//     return res.status(201).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (err) {
//     console.error("❌ DATABASE ERROR:", err.message);

//     return res.status(500).json({
//       success: false,
//       error: err.message, // IMPORTANT for debugging
//     });
//   }
// });

// export default router;


//  work with real data 

// import express from "express";
// import axios from "axios";
// import pool from "../db.js";
// import dotenv from "dotenv";

// dotenv.config();

// const router = express.Router();

// router.post("/scrape", async (req, res) => {
//   const { email, category, location } = req.body;

//   if (!email || !category) {
//     return res.status(400).json({
//       success: false,
//       error: "Email and category are required",
//     });
//   }

//   try {
//     const query = `${category} ${location || ""}`;

//     const response = await axios.get("https://serpapi.com/search.json", {
//       params: {
//         engine: "google_maps",
//         q: query,
//         type: "search",
//         api_key: process.env.SERP_API_KEY,
//       },
//     });

//     const places = response.data.local_results || [];

//     if (places.length === 0) {
//       return res.json({
//         success: true,
//         count: 0,
//         leads: [],
//       });
//     }

//     const savedLeads = [];

//     for (const place of places.slice(0, 10)) {
//       const result = await pool.query(
//         `INSERT INTO leads 
//         (user_email, category, location, company_name, website, phone)
//         VALUES ($1,$2,$3,$4,$5,$6)
//         RETURNING *`,
//         [
//           email,
//           category,
//           location,
//           place.title || "",
//           place.website || "",
//           place.phone || "",
//         ]
//       );

//       savedLeads.push(result.rows[0]);
//     }

//     res.json({
//       success: true,
//       count: savedLeads.length,
//       leads: savedLeads,
//     });

//   } catch (error) {
//     console.error("SERP API ERROR:", error.response?.data || error.message);

//     res.status(500).json({
//       success: false,
//       error: "SerpAPI request failed",
//     });
//   }
// });

// export default router;


import express from "express";
import axios from "axios";
import pool from "../db.js";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

/* ===============================
   Extract ONLY Valid Business Email
================================ */
const getEmailFromWebsite = async (website) => {
  try {
    if (!website) return null;

    const { data } = await axios.get(website, {
      timeout: 7000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
    });

    // Extract all emails
    const emailRegex =
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

    const matches = data.match(emailRegex);

    if (!matches) return null;

    // Remove duplicates
    const uniqueEmails = [...new Set(matches)];

    // Block system domains
    const blockedDomains = [
      "wixpress.com",
      "sentry.io",
      "example.com",
      "domain.com",
      "email.com",
      "godaddy.com",
      "cloudflare.com",
      "amazonaws.com",
      "google.com",
    ];

    // Block generic keywords
    const blockedKeywords = [
      "noreply",
      "no-reply",
      "donotreply",
      "test",
      "example",
      "admin@localhost",
    ];

    // Extract website domain
    let websiteDomain = "";
    try {
      websiteDomain = new URL(website).hostname.replace("www.", "");
    } catch {
      websiteDomain = "";
    }

    for (const email of uniqueEmails) {
      const emailLower = email.toLowerCase();

      // Skip blocked domains
      if (blockedDomains.some(domain => emailLower.includes(domain))) {
        continue;
      }

      // Skip generic emails
      if (blockedKeywords.some(keyword => emailLower.includes(keyword))) {
        continue;
      }

      // Prefer company domain email
      if (websiteDomain && emailLower.includes(websiteDomain.split(".")[0])) {
        return emailLower;
      }
    }

    // If no domain match found, return first clean email
    const cleanEmail = uniqueEmails.find(email => {
      const emailLower = email.toLowerCase();
      return (
        !blockedDomains.some(domain => emailLower.includes(domain)) &&
        !blockedKeywords.some(keyword => emailLower.includes(keyword))
      );
    });

    return cleanEmail || null;

  } catch (err) {
    return null;
  }
};


/* ===============================
   SCRAPE ROUTE
================================ */
router.post("/scrape", async (req, res) => {
  const { email, category, location } = req.body;

  if (!email || !category) {
    return res.status(400).json({
      success: false,
      error: "Email and category are required",
    });
  }

  try {
    const searchQuery = `${category} ${location || ""}`;

    const response = await axios.get(
      "https://serpapi.com/search.json",
      {
        params: {
          engine: "google_maps",
          q: searchQuery,
          type: "search",
          api_key: process.env.SERP_API_KEY,
        },
      }
    );

    const places = response.data.local_results || [];

    if (places.length === 0) {
      return res.json({
        success: true,
        count: 0,
        leads: [],
      });
    }

    const savedLeads = [];

    for (const place of places.slice(0, 10)) {
      const website = place.website || "";
      const phone = place.phone || "";
      const companyName = place.title || "";

      // 🔎 Extract email from website
      const companyEmail = await getEmailFromWebsite(
        website
      );

      // ✅ Check duplicate
      const duplicateCheck = await pool.query(
        `SELECT id FROM leads 
         WHERE user_email=$1 
         AND company_name=$2`,
        [email, companyName]
      );

      if (duplicateCheck.rows.length > 0) {
        continue;
      }

      // 💾 Insert Lead
      const result = await pool.query(
        `INSERT INTO leads 
        (user_email, category, location, company_name, company_email, website, phone)
        VALUES ($1,$2,$3,$4,$5,$6,$7)
        RETURNING *`,
        [
          email,
          category,
          location,
          companyName,
          companyEmail,
          website,
          phone,
        ]
      );

      savedLeads.push(result.rows[0]);
    }

    res.json({
      success: true,
      count: savedLeads.length,
      leads: savedLeads,
    });
  } catch (error) {
    console.error(
      "❌ SERP API ERROR:",
      error.response?.data || error.message
    );

    res.status(500).json({
      success: false,
      error: "Scraping failed",
    });
  }
});

export default router;
