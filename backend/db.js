import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

const buildPool = () => {
  if (process.env.DATABASE_URL) {
    let connectionString = process.env.DATABASE_URL.trim();
    const wantsSsl =
      process.env.PGSSL === "true" || /sslmode=(require|verify-ca|verify-full)/i.test(connectionString);

    // Strip sslmode query param so node-postgres honors rejectUnauthorized: false (required by Aiven CA)
    if (wantsSsl) {
      try {
        const parsed = new URL(connectionString);
        parsed.searchParams.delete("sslmode");
        connectionString = parsed.toString();
      } catch {
        // leave connectionString as-is if URL parsing fails
      }
    }

    return new Pool({
      connectionString,
      ssl: wantsSsl ? { rejectUnauthorized: false } : false,
    });
  }

  return new Pool({
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "admin123",
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE || "Leadgenai",
  });
};

const pool = buildPool();

export const initDb = async () => {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      auth0_id TEXT UNIQUE,
      name TEXT,
      email TEXT UNIQUE NOT NULL,
      picture TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      user_email TEXT NOT NULL,
      category TEXT,
      location TEXT,
      company_name TEXT,
      company_email TEXT,
      website TEXT,
      phone TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS email_settings (
      id SERIAL PRIMARY KEY,
      user_email TEXT UNIQUE NOT NULL,
      smtp_host TEXT NOT NULL,
      smtp_port INTEGER NOT NULL DEFAULT 587,
      smtp_user TEXT NOT NULL,
      smtp_pass TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS campaigns (
      id SERIAL PRIMARY KEY,
      user_email TEXT NOT NULL,
      subject TEXT,
      message TEXT,
      total_emails INTEGER DEFAULT 0,
      sent INTEGER DEFAULT 0,
      failed INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS email_validation_logs (
      id SERIAL PRIMARY KEY,
      user_email TEXT NOT NULL,
      total INTEGER DEFAULT 0,
      valid INTEGER DEFAULT 0,
      invalid INTEGER DEFAULT 0,
      disposable INTEGER DEFAULT 0,
      no_mx INTEGER DEFAULT 0,
      risky INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS hashtag_search_logs (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      title TEXT NOT NULL,
      hashtags TEXT[],
      source TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      user_email TEXT NOT NULL,
      amount NUMERIC(10, 2) NOT NULL,
      status TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );`,
    `CREATE TABLE IF NOT EXISTS gmail_tokens (
      id SERIAL PRIMARY KEY,
      user_email TEXT UNIQUE NOT NULL,
      gmail_address TEXT NOT NULL,
      refresh_token TEXT NOT NULL,
      access_token TEXT,
      expires_at BIGINT,
      updated_at TIMESTAMP DEFAULT NOW()
    );`,
  ];

  for (const sql of statements) {
    await pool.query(sql);
  }
};

export default pool;
