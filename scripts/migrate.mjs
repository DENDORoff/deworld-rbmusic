import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function loadEnvFile(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return;
  const content = fs.readFileSync(p, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let value = trimmed.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL_UNPOOLED or DATABASE_URL is required.");
  process.exit(1);
}

const sql = fs.readFileSync(path.join(root, "db", "schema.sql"), "utf8");
const seed = fs.readFileSync(path.join(root, "db", "seed.sql"), "utf8");

const pool = new pg.Pool({
  connectionString,
  ssl: connectionString.includes("localhost") ? undefined : { rejectUnauthorized: true },
});

async function main() {
  const client = await pool.connect();
  try {
    console.log("Applying schema...");
    await client.query(sql);
    console.log("Applying seed...");
    await client.query(seed);

    const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "";
    if (adminEmail && adminPassword) {
      const existing = await client.query("SELECT id FROM users WHERE email_normalized = $1 LIMIT 1", [adminEmail]);
      if (existing.rowCount === 0) {
        const hash = await bcrypt.hash(adminPassword, 12);
        await client.query(
          `INSERT INTO users (email, email_normalized, password_hash, display_name, role)
           VALUES ($1, $2, $3, $4, 'admin')`,
          [adminEmail, adminEmail, hash, "Admin"],
        );
        console.log(`Admin user created: ${adminEmail}`);
      } else {
        console.log("Admin user already exists, skipping bootstrap.");
      }
    } else {
      console.log("ADMIN_EMAIL/ADMIN_PASSWORD not set, skipping admin bootstrap.");
    }

    console.log("Migration complete.");
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
