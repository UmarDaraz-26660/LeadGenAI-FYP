import express from "express";
import dns from "node:dns/promises";
import pool from "../db.js";

const router = express.Router();

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "10minutemail.com",
  "10minutemail.net",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "sharklasers.com",
  "grr.la",
  "yopmail.com",
  "yopmail.fr",
  "trashmail.com",
  "trashmail.net",
  "fakeinbox.com",
  "getnada.com",
  "nada.email",
  "dispostable.com",
  "maildrop.cc",
  "mintemail.com",
  "throwawaymail.com",
  "mohmal.com",
  "emailondeck.com",
  "burnermail.io",
  "mailnesia.com",
  "tempr.email",
  "mytemp.email",
  "inboxbear.com",
  "spamgourmet.com",
  "getairmail.com",
  "discard.email",
  "dropmail.me",
  "harakirimail.com",
  "jetable.org",
  "mailexpire.com",
  "mailcatch.com",
  "mailsac.com",
  "moakt.com",
  "noopmail.com",
  "spambog.com",
  "tempinbox.com",
  "tmpmail.org",
  "tmpmail.net",
  "wegwerfmail.de",
]);

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "zoho.com",
  "gmx.com",
  "yandex.com",
  "mail.com",
]);

const ROLE_PREFIXES = new Set([
  "noreply",
  "no-reply",
  "donotreply",
  "do-not-reply",
  "admin",
  "administrator",
  "postmaster",
  "webmaster",
  "hostmaster",
  "abuse",
  "support",
  "help",
  "info",
  "contact",
  "sales",
  "billing",
  "marketing",
  "office",
  "hr",
  "jobs",
  "careers",
  "privacy",
  "security",
]);

const DOMAIN_TYPOS = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.con": "gmail.com",
  "gmai.com": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "iclod.com": "icloud.com",
  "icoud.com": "icloud.com",
  "protonmial.com": "protonmail.com",
};

const isValidFormat = (email) =>
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email);

const resolvePrimaryMX = async (domain, cache) => {
  if (cache && cache.has(domain)) {
    return cache.get(domain);
  }

  try {
    const records = await dns.resolveMx(domain);
    if (Array.isArray(records) && records.length > 0) {
      records.sort((a, b) => a.priority - b.priority);
      const result = { mx_found: true, mx_record: records[0].exchange };
      if (cache) cache.set(domain, result);
      return result;
    }
  } catch {
    // domain has no MX or lookup failed
  }

  const fallback = { mx_found: false, mx_record: null };
  if (cache) cache.set(domain, fallback);
  return fallback;
};

const evaluateEmail = async (rawEmail, mxCache) => {
  const email = String(rawEmail || "")
    .replace(/^["'\s]+|["'\s]+$/g, "")
    .toLowerCase();

  if (!isValidFormat(email)) {
    return {
      email,
      status: "invalid",
      reason: "Invalid email syntax",
      mx_found: false,
      mx_record: null,
      free_email: false,
      role_based: false,
      did_you_mean: null,
    };
  }

  const [localPart, domain] = email.split("@");
  const free_email = FREE_EMAIL_DOMAINS.has(domain);
  const role_based = ROLE_PREFIXES.has(localPart);
  const typoFix = DOMAIN_TYPOS[domain] ? `${localPart}@${DOMAIN_TYPOS[domain]}` : null;

  if (typoFix) {
    return {
      email,
      status: "invalid",
      reason: `Possible domain typo — did you mean ${typoFix}?`,
      mx_found: false,
      mx_record: null,
      free_email: false,
      role_based,
      did_you_mean: typoFix,
    };
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      email,
      status: "disposable",
      reason: "Known disposable / temporary email provider",
      mx_found: true,
      mx_record: null,
      free_email: false,
      role_based,
      did_you_mean: null,
    };
  }

  const { mx_found, mx_record } = await resolvePrimaryMX(domain, mxCache);

  if (!mx_found) {
    return {
      email,
      status: "no_mx",
      reason: "Domain has no active MX mail servers",
      mx_found: false,
      mx_record: null,
      free_email,
      role_based,
      did_you_mean: null,
    };
  }

  if (
    domain.includes("test") ||
    domain.includes("example") ||
    role_based
  ) {
    return {
      email,
      status: "risky",
      reason: role_based
        ? "Role-based address (higher bounce / lower reply rate)"
        : "Test or placeholder domain",
      mx_found: true,
      mx_record,
      free_email,
      role_based,
      did_you_mean: null,
    };
  }

  return {
    email,
    status: "valid",
    reason: "Valid syntax & active MX mail server",
    mx_found: true,
    mx_record,
    free_email,
    role_based: false,
    did_you_mean: null,
  };
};

router.post("/validate-email", async (req, res) => {
  const { email, user_email } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "Email required" });
  }

  try {
    const result = await evaluateEmail(email);

    if (user_email) {
      await pool.query(
        `INSERT INTO email_validation_logs
          (user_email, total, valid, invalid, disposable, no_mx, risky)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user_email,
          1,
          result.status === "valid" ? 1 : 0,
          result.status === "invalid" ? 1 : 0,
          result.status === "disposable" ? 1 : 0,
          result.status === "no_mx" ? 1 : 0,
          result.status === "risky" ? 1 : 0,
        ]
      );
    }

    return res.json(result);
  } catch (err) {
    console.error("❌ Validate email error:", err.message);
    return res.status(500).json({ error: "Email validation failed" });
  }
});

router.post("/validate-bulk", async (req, res) => {
  const { emails, user_email } = req.body || {};

  if (!Array.isArray(emails) || emails.length === 0) {
    return res.status(400).json({ error: "Non-empty emails array required" });
  }

  // Strip quotes/spaces & deduplicate
  const cleaned = [
    ...new Set(
      emails
        .map((e) => String(e || "").replace(/^["'\s]+|["'\s]+$/g, "").toLowerCase())
        .filter((e) => e.length > 0)
    ),
  ];

  const stats = {
    total: cleaned.length,
    valid: 0,
    invalid: 0,
    disposable: 0,
    no_mx: 0,
    risky: 0,
  };

  try {
    const mxCache = new Map();
    const results = await Promise.all(
      cleaned.map(async (item) => {
        const resItem = await evaluateEmail(item, mxCache);
        stats[resItem.status] = (stats[resItem.status] || 0) + 1;
        return resItem;
      })
    );

    if (user_email) {
      await pool.query(
        `INSERT INTO email_validation_logs
          (user_email, total, valid, invalid, disposable, no_mx, risky)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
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

    return res.json({ results, stats });
  } catch (err) {
    console.error("❌ Bulk validation error:", err.message);
    return res.status(500).json({ error: "Bulk validation failed" });
  }
});

export default router;
