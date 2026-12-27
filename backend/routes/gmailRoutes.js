import express from "express";
import axios from "axios";
import pool from "../db.js";
import { encryptSecret, decryptSecret } from "../utils/crypto.js";

const router = express.Router();

const getPrimaryFrontendUrl = () => {
  const first = (process.env.FRONTEND_URL || "https://lead-gen-ai-fyp.vercel.app")
    .split(",")[0]
    .trim()
    .replace(/\/+$/, "");
  return first || "http://localhost:8080";
};

const getRedirectUri = (req) => {
  if (process.env.GOOGLE_REDIRECT_URI) {
    return process.env.GOOGLE_REDIRECT_URI.trim();
  }
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.headers["x-forwarded-host"] || req.get("host");
  return `${proto}://${host}/api/gmail/callback`;
};

const encodeState = (payload) =>
  Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");

const decodeState = (raw) => {
  try {
    return JSON.parse(Buffer.from(String(raw || ""), "base64url").toString("utf8"));
  } catch {
    return null;
  }
};

// 1) START GOOGLE OAUTH FLOW
router.get("/gmail/connect", (req, res) => {
  const userEmail = String(req.query.email || "").trim().toLowerCase();
  const returnOrigin = String(req.query.origin || "").trim().replace(/\/+$/, "");

  if (!userEmail) {
    return res.status(400).json({ error: "email query parameter is required" });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(500).json({
      error: "GOOGLE_CLIENT_ID is not configured on the backend server yet.",
    });
  }

  const redirectUri = getRedirectUri(req);
  const state = encodeState({
    user_email: userEmail,
    origin: returnOrigin || getPrimaryFrontendUrl(),
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/userinfo.email",
    ].join(" "),
    state,
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// 2) GOOGLE OAUTH CALLBACK
router.get("/gmail/callback", async (req, res) => {
  const { code, state, error } = req.query;
  const parsedState = decodeState(state);
  const frontendBase = parsedState?.origin || getPrimaryFrontendUrl();

  if (error || !code || !parsedState?.user_email) {
    return res.redirect(
      `${frontendBase}/dashboard/settings?gmail=error&reason=${encodeURIComponent(
        String(error || "missing_code")
      )}`
    );
  }

  try {
    const redirectUri = getRedirectUri(req);

    // Exchange authorization code for tokens over HTTPS (port 443)
    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        timeout: 15000,
      }
    );

    const { access_token, refresh_token, expires_in, scope } = tokenRes.data;

    // Verify the user actually checked "Send email on your behalf" on Google's consent screen
    let grantedScopes = String(scope || "");
    if (!grantedScopes) {
      try {
        const infoRes = await axios.get("https://oauth2.googleapis.com/tokeninfo", {
          params: { access_token },
          timeout: 8000,
        });
        grantedScopes = String(infoRes.data?.scope || "");
      } catch {
        // leave empty if tokeninfo fails
      }
    }

    if (!grantedScopes.includes("https://www.googleapis.com/auth/gmail.send")) {
      console.warn("⚠️ Gmail OAuth missing gmail.send scope for:", parsedState.user_email);
      return res.redirect(
        `${frontendBase}/dashboard/settings?gmail=error&reason=missing_send_permission`
      );
    }

    // Fetch connected Gmail address
    const userInfoRes = await axios.get("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${access_token}` },
      timeout: 10000,
    });

    const gmailAddress = userInfoRes.data?.email || parsedState.user_email;
    const expiresAt = Date.now() + Number(expires_in || 3500) * 1000;

    // Preserve existing refresh_token if Google didn't return a new one
    let encryptedRefresh = refresh_token ? encryptSecret(refresh_token) : "";
    if (!encryptedRefresh) {
      const existing = await pool.query(
        "SELECT refresh_token FROM gmail_tokens WHERE user_email = $1",
        [parsedState.user_email]
      );
      encryptedRefresh = existing.rows[0]?.refresh_token || "";
    }

    if (!encryptedRefresh) {
      return res.redirect(`${frontendBase}/dashboard/settings?gmail=error&reason=no_refresh_token`);
    }

    await pool.query(
      `
      INSERT INTO gmail_tokens (user_email, gmail_address, refresh_token, access_token, expires_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
      ON CONFLICT (user_email)
      DO UPDATE SET
        gmail_address = EXCLUDED.gmail_address,
        refresh_token = EXCLUDED.refresh_token,
        access_token = EXCLUDED.access_token,
        expires_at = EXCLUDED.expires_at,
        updated_at = NOW()
      `,
      [
        parsedState.user_email,
        gmailAddress,
        encryptedRefresh,
        encryptSecret(access_token),
        expiresAt,
      ]
    );

    return res.redirect(
      `${frontendBase}/dashboard/settings?gmail=connected&account=${encodeURIComponent(gmailAddress)}`
    );
  } catch (err) {
    console.error("❌ Gmail OAuth callback error:", err.response?.data || err.message);
    return res.redirect(`${frontendBase}/dashboard/settings?gmail=error&reason=token_exchange_failed`);
  }
});

// 3) CHECK GMAIL CONNECTION STATUS
router.get("/gmail/status/:email", async (req, res) => {
  const email = String(req.params.email || "").trim().toLowerCase();

  try {
    const result = await pool.query(
      "SELECT gmail_address, updated_at FROM gmail_tokens WHERE user_email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({
        connected: false,
        configured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      });
    }

    return res.json({
      connected: true,
      configured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      gmail_address: result.rows[0].gmail_address,
      updated_at: result.rows[0].updated_at,
    });
  } catch (err) {
    console.error("❌ Gmail status error:", err.message);
    return res.status(500).json({ error: "Failed to check Gmail connection status" });
  }
});

// 4) DISCONNECT GMAIL
router.delete("/gmail/disconnect/:email", async (req, res) => {
  const email = String(req.params.email || "").trim().toLowerCase();

  try {
    await pool.query("DELETE FROM gmail_tokens WHERE user_email = $1", [email]);
    return res.json({ success: true });
  } catch (err) {
    console.error("❌ Gmail disconnect error:", err.message);
    return res.status(500).json({ error: "Failed to disconnect Gmail" });
  }
});

/**
 * Helper: Send an email via Gmail REST API over HTTPS (port 443).
 * Returns null if the user has not connected Gmail API.
 */
export const getGmailApiSender = async (userEmail) => {
  const email = String(userEmail || "").trim().toLowerCase();
  const result = await pool.query(
    "SELECT gmail_address, refresh_token, access_token, expires_at FROM gmail_tokens WHERE user_email = $1",
    [email]
  );

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  let accessToken = row.access_token ? decryptSecret(row.access_token) : "";
  const refreshToken = decryptSecret(row.refresh_token);
  let expiresAt = Number(row.expires_at || 0);

  const ensureValidAccessToken = async () => {
    if (accessToken && Date.now() < expiresAt - 60_000) {
      return accessToken;
    }

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        timeout: 15000,
      }
    );

    accessToken = tokenRes.data.access_token;
    expiresAt = Date.now() + Number(tokenRes.data.expires_in || 3500) * 1000;

    await pool.query(
      "UPDATE gmail_tokens SET access_token = $1, expires_at = $2, updated_at = NOW() WHERE user_email = $3",
      [encryptSecret(accessToken), expiresAt, email]
    );

    return accessToken;
  };

  // Verify refresh works before starting a sequence
  await ensureValidAccessToken();

  return {
    provider: "gmail_api",
    from: row.gmail_address,
    sendOne: async ({ to, subject, text }) => {
      const token = await ensureValidAccessToken();
      const mime = [
        `From: ${row.gmail_address}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "MIME-Version: 1.0",
        'Content-Type: text/plain; charset="UTF-8"',
        "",
        text,
      ].join("\r\n");

      const raw = Buffer.from(mime, "utf8").toString("base64url");

      try {
        await axios.post(
          "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
          { raw },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            timeout: 15000,
          }
        );
      } catch (apiErr) {
        const msg = apiErr.response?.data?.error?.message || apiErr.message;
        throw new Error(`Gmail API error: ${msg}`);
      }
    },
  };
};

export default router;
