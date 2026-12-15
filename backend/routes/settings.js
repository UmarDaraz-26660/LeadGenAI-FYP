// // router.post("/email-settings", async (req, res) => {
// //   const {
// //     use_custom_email,
// //     custom_email,
// //     custom_email_name,
// //   } = req.body;

// //   const userId = 1;

// //   try {
// //     await pool.query(
// //       `
// //       INSERT INTO email_settings (user_id, use_custom_email, custom_email, custom_email_name)
// //       VALUES ($1, $2, $3, $4)
// //       ON CONFLICT (user_id)
// //       DO UPDATE SET
// //         use_custom_email = EXCLUDED.use_custom_email,
// //         custom_email = EXCLUDED.custom_email,
// //         custom_email_name = EXCLUDED.custom_email_name
// //     `,
// //       [userId, use_custom_email, custom_email, custom_email_name]
// //     );

// //     res.json({ success: true });
// //   } catch (err) {
// //     console.error(err);
// //     res.status(500).json({ error: "Failed to save email settings" });
// //   }
// // });



// import express from "express";
// import pool from "../db.js"; // adjust path if needed

// const router = express.Router();

// /* ===============================
//    GET SETTINGS (USED ON PAGE LOAD)
// ================================ */
// router.get("/settings", async (req, res) => {
//   const userEmail = "test@example.com"; // later from auth

//   try {
//     const result = await pool.query(
//       `
//       SELECT user_email, smtp_host, smtp_port, smtp_user
//       FROM email_settings
//       WHERE user_email = $1
//       `,
//       [userEmail]
//     );

//     const row = result.rows[0];

//     res.json({
//       profile: {
//         full_name: "",
//       },
//       emailSettings: row
//         ? {
//             use_custom_email: true,
//             custom_email: row.user_email,
//             custom_email_name: row.smtp_user,
//             smtp_host: row.smtp_host,
//             smtp_port: row.smtp_port,
//           }
//         : {
//             use_custom_email: false,
//             custom_email: "",
//             custom_email_name: "",
//           },
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to load settings" });
//   }
// });

// /* ===============================
//    SAVE EMAIL SETTINGS (YOU ALREADY HAD THIS)
// ================================ */
// router.post("/email-settings", async (req, res) => {
//   const {
//     custom_email,
//     smtp_host,
//     smtp_port,
//     smtp_user,
//     smtp_pass,
//   } = req.body;

//   try {
//     await pool.query(
//       `
//       INSERT INTO email_settings
//       (user_email, smtp_host, smtp_port, smtp_user, smtp_pass)
//       VALUES ($1, $2, $3, $4, $5)
//       ON CONFLICT (user_email)
//       DO UPDATE SET
//         smtp_host = EXCLUDED.smtp_host,
//         smtp_port = EXCLUDED.smtp_port,
//         smtp_user = EXCLUDED.smtp_user,
//         smtp_pass = EXCLUDED.smtp_pass
//       `,
//       [custom_email, smtp_host, smtp_port, smtp_user, smtp_pass]
//     );

//     res.json({ success: true });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to save email settings" });
//   }
// });

// export default router;