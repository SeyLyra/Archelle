// Runs before every build: sets up or updates the database tables when DATABASE_URL is set.
// Without a database it does nothing, and the site uses the built-in prices and links.
import { execSync } from "node:child_process";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

if (!process.env.DATABASE_URL) {
  console.log("No DATABASE_URL: skipping database setup.");
} else {
  try {
    execSync("npx prisma migrate deploy", { stdio: "inherit" });
  } catch {
    console.error("Database setup failed. Check DATABASE_URL.");
    process.exit(1);
  }
}
