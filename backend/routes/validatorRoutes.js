





// // free version

// import express from "express";
// import dns from "dns/promises";

// const router = express.Router();

// /* ===============================
//    BIG DISPOSABLE LIST (extendable)
// ================================ */
// const disposableDomains = [
//   "mailinator.com","10minutemail.com","tempmail.com",
//   "guerrillamail.com","yopmail.com","trashmail.com",
//   "fakeinbox.com","temp-mail.org","getnada.com"
// ];

// /* ===============================
//    FORMAT CHECK
// ================================ */
// const isValidFormat = (email) => {
//   return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
// };

// /* ===============================
//    MX RECORD CHECK
// ================================ */
// const hasMXRecord = async (domain) => {
//   try {
//     const mxRecords = await dns.resolveMx(domain);
//     return mxRecords && mxRecords.length > 0;
//   } catch {
//     return false;
//   }
// };

// /* ===============================
//    SINGLE EMAIL VALIDATION
// ================================ */
// router.post("/validate-email", async (req, res) => {
//   const { email } = req.body;

//   if (!email) {
//     return res.status(400).json({ error: "Email required" });
//   }

//   let status = "invalid";

//   if (!isValidFormat(email)) {
//     return res.json({ email, status: "invalid" });
//   }

//   const domain = email.split("@")[1];

//   // Disposable check
//   if (disposableDomains.includes(domain)) {
//     return res.json({ email, status: "disposable" });
//   }

//   // MX check
//   const hasMX = await hasMXRecord(domain);

//   if (!hasMX) {
//     return res.json({ email, status: "no_mx" });
//   }

//   // Risky domains (example)
//   if (domain.includes("test") || domain.includes("example")) {
//     return res.json({ email, status: "risky" });
//   }

//   return res.json({ email, status: "valid" });
// });

// /* ===============================
//    BULK VALIDATION (FAST)
// ================================ */
// router.post("/validate-bulk", async (req, res) => {
//   const { emails } = req.body;

//   if (!Array.isArray(emails)) {
//     return res.status(400).json({ error: "Emails array required" });
//   }

//   try {
//     const results = await Promise.all(
//       emails.map(async (email) => {
//         if (!isValidFormat(email)) {
//           return { email, status: "invalid" };
//         }

//         const domain = email.split("@")[1];

//         if (disposableDomains.includes(domain)) {
//           return { email, status: "disposable" };
//         }

//         const hasMX = await hasMXRecord(domain);

//         if (!hasMX) {
//           return { email, status: "no_mx" };
//         }

//         if (domain.includes("test") || domain.includes("example")) {
//           return { email, status: "risky" };
//         }

//         return { email, status: "valid" };
//       })
//     );

//     res.json({ results });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Bulk validation failed" });
//   }
// });

// export default router;




import express from "express";
import dns from "dns/promises";
import pool from "../db.js";

const router = express.Router();

/* =============================== */
const disposableDomains = [
  "mailinator.com","10minutemail.com","tempmail.com",
  "guerrillamail.com","yopmail.com","trashmail.com",
  "fakeinbox.com","temp-mail.org","getnada.com"
];

const isValidFormat = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const hasMXRecord = async (domain) => {
  try {
    const mx = await dns.resolveMx(domain);
    return mx.length > 0;
  } catch {
    return false;
  }
};

/* ===============================
   SINGLE VALIDATION
================================ */
router.post("/validate-email", async (req, res) => {
  const { email, user_email } = req.body;

  if (!email) return res.status(400).json({ error: "Email required" });

  let status = "invalid";

  if (!isValidFormat(email)) {
    status = "invalid";
  } else {
    const domain = email.split("@")[1];

    if (disposableDomains.includes(domain)) {
      status = "disposable";
    } else if (!(await hasMXRecord(domain))) {
      status = "no_mx";
    } else if (domain.includes("test") || domain.includes("example")) {
      status = "risky";
    } else {
      status = "valid";
    }
  }

  // ✅ SAVE TO DB
  if (user_email) {
    await pool.query(
      `INSERT INTO email_validation_logs 
      (user_email, total, valid, invalid, disposable, no_mx, risky)
      VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        user_email,
        1,
        status === "valid" ? 1 : 0,
        status === "invalid" ? 1 : 0,
        status === "disposable" ? 1 : 0,
        status === "no_mx" ? 1 : 0,
        status === "risky" ? 1 : 0,
      ]
    );
  }

  res.json({ email, status });
});

/* ===============================
   BULK VALIDATION
================================ */
router.post("/validate-bulk", async (req, res) => {
  const { emails, user_email } = req.body;

  if (!Array.isArray(emails)) {
    return res.status(400).json({ error: "Emails array required" });
  }

  let stats = {
    total: emails.length,
    valid: 0,
    invalid: 0,
    disposable: 0,
    no_mx: 0,
    risky: 0,
  };

  try {
    const results = await Promise.all(
      emails.map(async (email) => {
        if (!isValidFormat(email)) {
          stats.invalid++;
          return { email, status: "invalid" };
        }

        const domain = email.split("@")[1];

        if (disposableDomains.includes(domain)) {
          stats.disposable++;
          return { email, status: "disposable" };
        }

        if (!(await hasMXRecord(domain))) {
          stats.no_mx++;
          return { email, status: "no_mx" };
        }

        if (domain.includes("test") || domain.includes("example")) {
          stats.risky++;
          return { email, status: "risky" };
        }

        stats.valid++;
        return { email, status: "valid" };
      })
    );

    // ✅ SAVE BULK RESULT
    if (user_email) {
      await pool.query(
        `INSERT INTO email_validation_logs 
        (user_email, total, valid, invalid, disposable, no_mx, risky)
        VALUES ($1,$2,$3,$4,$5,$6,$7)`,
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

    res.json({ results });

  } catch (err) {
    res.status(500).json({ error: "Bulk validation failed" });
  }
});

export default router;
