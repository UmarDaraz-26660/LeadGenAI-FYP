import crypto from "crypto";

const PREFIX = "enc:v1:";

const getKey = () => {
  const raw =
    process.env.SMTP_ENCRYPTION_KEY ||
    process.env.SERP_API_KEY ||
    "leadgenai-local-dev-encryption-key";
  return crypto.createHash("sha256").update(raw).digest();
};

export const encryptSecret = (plainText) => {
  if (!plainText || typeof plainText !== "string") return "";
  if (plainText.startsWith(PREFIX)) return plainText;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
};

export const decryptSecret = (stored) => {
  if (!stored || typeof stored !== "string") return "";
  // Gracefully support legacy plaintext rows already in PostgreSQL
  if (!stored.startsWith(PREFIX)) return stored;

  try {
    const parts = stored.slice(PREFIX.length).split(":");
    if (parts.length !== 3) return stored;

    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch (err) {
    console.error("❌ Failed to decrypt secret:", err.message);
    return stored;
  }
};
