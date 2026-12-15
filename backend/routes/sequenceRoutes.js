

import express from "express";
import pool from "../db.js";
import nodemailer from "nodemailer";

const router = express.Router();

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

/* ===============================
   SAVE / UPDATE SMTP
================================ */
router.post("/email-settings", async (req, res) => {
  const { user_email, smtp_host, smtp_port, smtp_user, smtp_pass } = req.body;

  try {
    await pool.query(
      `
      INSERT INTO email_settings (user_email, smtp_host, smtp_port, smtp_user, smtp_pass)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (user_email)
      DO UPDATE SET
        smtp_host = EXCLUDED.smtp_host,
        smtp_port = EXCLUDED.smtp_port,
        smtp_user = EXCLUDED.smtp_user,
        smtp_pass = EXCLUDED.smtp_pass
      `,
      [user_email, smtp_host, smtp_port, smtp_user, smtp_pass]
    );

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save SMTP" });
  }
});

/* ===============================
   GET SMTP (AUTO LOAD)
================================ */
router.get("/email-settings/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM email_settings WHERE user_email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({ exists: false });
    }

    res.json({
      exists: true,
      data: result.rows[0],
    });

  } catch (err) {
    res.status(500).json({ error: "Failed to fetch SMTP" });
  }
});

/* ===============================
   SEND EMAILS (USES DB SMTP)
================================ */
// router.post("/send-sequence", async (req, res) => {
//   const { user_email, subject, message, emails, delay } = req.body;

//   try {
//     const result = await pool.query(
//       "SELECT * FROM email_settings WHERE user_email=$1",
//       [user_email]
//     );

//     if (result.rows.length === 0) {
//       return res.status(400).json({ error: "SMTP not configured" });
//     }

//     const smtp = result.rows[0];

//     const transporter = nodemailer.createTransport({
//       host: smtp.smtp_host,
//       port: smtp.smtp_port,
//       secure: false,
//       auth: {
//         user: smtp.smtp_user,
//         pass: smtp.smtp_pass,
//       },
//     });

//     let sent = 0;
//     let failed = 0;

//     for (let i = 0; i < emails.length; i++) {
//       try {
//         await transporter.sendMail({
//           from: smtp.smtp_user,
//           to: emails[i],
//           subject,
//           text: message,
//         });

//         sent++;
//         console.log("✅", emails[i]);

//       } catch (err) {
//         failed++;
//         console.log("❌", emails[i]);
//       }

//       if (i !== emails.length - 1) {
//         await wait(delay * 1000);
//       }
//     }

//     res.json({
//       report: {
//         total: emails.length,
//         sent,
//         failed,
//       },
//     });

//   } catch (err) {
//     res.status(500).json({ error: "Sending failed" });
//   }
// });



router.post("/send-sequence", async (req, res) => {
  const { user_email, subject, message, emails, delay } = req.body;

  try {
    // 🔥 1. GET SMTP
    const result = await pool.query(
      "SELECT * FROM email_settings WHERE user_email=$1",
      [user_email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "SMTP not configured" });
    }

    const smtp = result.rows[0];

    const transporter = nodemailer.createTransport({
      host: smtp.smtp_host,
      port: smtp.smtp_port,
      secure: false,
      auth: {
        user: smtp.smtp_user,
        pass: smtp.smtp_pass,
      },
    });

    let sent = 0;
    let failed = 0;

    // 🔥 2. SEND EMAILS
    for (let i = 0; i < emails.length; i++) {
      try {
        await transporter.sendMail({
          from: smtp.smtp_user,
          to: emails[i],
          subject,
          text: message,
        });

        sent++;
        console.log("✅", emails[i]);

      } catch (err) {
        failed++;
        console.log("❌", emails[i]);
      }

      if (i !== emails.length - 1) {
        await wait(delay * 1000);
      }
    }

    // 🔥 3. SAVE CAMPAIGN IN DB
    await pool.query(
      `
      INSERT INTO campaigns
      (user_email, subject, message, total_emails, sent, failed)
      VALUES ($1,$2,$3,$4,$5,$6)
      `,
      [
        user_email,
        subject,
        message,
        emails.length,
        sent,
        failed,
      ]
    );

    // 🔥 4. RESPONSE
    res.json({
      report: {
        total: emails.length,
        sent,
        failed,
      },
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sending failed" });
  }
});


// get campaigns for user

router.get("/campaigns/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM campaigns WHERE user_email=$1 ORDER BY created_at DESC",
      [email]
    );

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch campaigns" });
  }
});


export default router;