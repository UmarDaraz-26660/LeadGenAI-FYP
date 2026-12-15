// import express from "express";
// import googleTrends from "google-trends-api";

// const router = express.Router();

// // router.post("/", async (req, res) => {
// //   const { title } = req.body;

// //   if (!title) {
// //     return res.status(400).json({ message: "Title is required" });
// //   }

// //   try {
// //     const results = await googleTrends.relatedQueries({
// //       keyword: title,
// //       geo: "US",
// //     });

// //     const parsed = JSON.parse(results);

// //     const hashtags =
// //       parsed.default?.rankedList?.[0]?.rankedKeyword
// //         ?.slice(0, 15)
// //         .map((item) => `#${item.query.replace(/\s+/g, "")}`) || [];

// //     res.json({
// //       title,
// //       hashtags,
// //     });
// //   } catch (error) {
// //     console.error("Google Trends Error:", error);
// //     res.status(500).json({ message: "Failed to fetch hashtags" });
// //   }
// // });
// router.post("/", async (req, res) => {
//   const { title } = req.body;

//   if (!title) {
//     return res.status(400).json({ message: "Title is required" });
//   }

//   try {
//     const results = await googleTrends.relatedQueries({
//       keyword: title,
//       geo: "US",
//       hl: "en-US",
//       timezone: 300,
//     });

//     // ✅ SAFETY CHECK
//     if (typeof results !== "string" || results.startsWith("<")) {
//       throw new Error("Google returned HTML instead of JSON");
//     }

//     const parsed = JSON.parse(results);

//     const keywords =
//       parsed?.default?.rankedList?.[0]?.rankedKeyword || [];

//     if (!keywords.length) {
//       throw new Error("No Google Trends data");
//     }

//     const hashtags = keywords.slice(0, 15).map(
//       (item) => `#${item.query.replace(/\s+/g, "")}`
//     );

//     return res.json({
//       title,
//       hashtags,
//       source: "google-trends",
//     });
//   } catch (error) {
//     console.warn("TRENDS BLOCKED → FALLBACK USED");

//     // ✅ SMART FALLBACK (SEO-style)
//     const base = title
//       .toLowerCase()
//       .split(" ")
//       .filter((w) => w.length > 3);

//     const fallback = [
//       ...base.map((w) => `#${w}`),
//       "#youtubeautomation",
//       "#contentcreator",
//       "#digitalmarketing",
//       "#seo",
//       "#viral",
//     ];

//     return res.json({
//       title,
//       hashtags: fallback.slice(0, 15),
//       source: "fallback",
//     });
//   }
// });




// export default router;


// with database

import express from "express";
import googleTrends from "google-trends-api";
import pool from "../db.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { title, email } = req.body;

  if (!title || !email) {
    return res.status(400).json({
      message: "Title and email are required",
    });
  }

  let hashtags = [];
  let source = "google-trends";

  try {
    const results = await googleTrends.relatedQueries({
      keyword: title,
      geo: "US",
      hl: "en-US",
      timezone: 300,
    });

    // 🛡 Safety check
    if (typeof results !== "string" || results.startsWith("<")) {
      throw new Error("Google returned HTML instead of JSON");
    }

    const parsed = JSON.parse(results);

    const keywords =
      parsed?.default?.rankedList?.[0]?.rankedKeyword || [];

    if (!keywords.length) {
      throw new Error("No Google Trends data");
    }

    hashtags = keywords.slice(0, 15).map(
      (item) => `#${item.query.replace(/\s+/g, "")}`
    );
  } catch (error) {
    console.warn("⚠️ TRENDS BLOCKED → USING FALLBACK");

    source = "fallback";

    const base = title
      .toLowerCase()
      .split(" ")
      .filter((w) => w.length > 3);

    hashtags = [
      ...base.map((w) => `#${w}`),
      "#youtubeautomation",
      "#contentcreator",
      "#digitalmarketing",
      "#seo",
      "#viral",
    ].slice(0, 15);
  }

  try {
    // ✅ SAVE TO DATABASE
    const result = await pool.query(
      `INSERT INTO hashtag_search_logs (email, title, hashtags, source)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [email, title, hashtags, source]
    );

    return res.json({
      success: true,
      title,
      hashtags,
      source,
      log: result.rows[0],
    });
  } catch (dbError) {
    console.error("❌ DB INSERT ERROR:", dbError);
    return res.status(500).json({
      message: "Failed to save hashtag search",
    });
  }
});

export default router;
