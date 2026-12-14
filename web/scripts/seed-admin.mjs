// npm run seed: makes (or updates) your admin account. It asks for the email and the password
// in the terminal; the password is hidden while you type and only a scrambled copy is saved.
//
// Use it against any database by setting DATABASE_URL first (it also reads .env.local and .env).
import { createInterface } from "node:readline";
import { config } from "dotenv";
import pg from "pg";
import { hashPassword } from "../src/lib/password-hash.mjs";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const MIN = 12;

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Show nothing while the password is typed.
      rl._writeToOutput = (s) => {
        if (s.startsWith(question)) rl.output.write(question);
        else if (s.includes("\n") || s.includes("\r")) rl.output.write("\n");
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("No DATABASE_URL found. Put it in .env.local (or .env), or run: DATABASE_URL=... npm run seed");
    process.exit(1);
  }
  if (!process.stdin.isTTY) {
    console.error("Please run this in a terminal, so you can type your password privately.");
    process.exit(1);
  }

  console.log("\n✨ Archelle admin account\n");

  let email = "";
  while (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    email = (await ask("Admin email: ")).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) console.log("  That doesn't look like an email. Try again.");
  }

  let password = "";
  for (;;) {
    password = await ask(`Password (at least ${MIN} characters, hidden): `, { hidden: true });
    if (password.length < MIN) {
      console.log(`  Too short: please use at least ${MIN} characters (16+ is even better).`);
      continue;
    }
    if (password.trim() !== password) {
      console.log("  Please don't start or end the password with a space.");
      continue;
    }
    const again = await ask("Type it again: ", { hidden: true });
    if (again === password) break;
    console.log("  Those didn't match. Let's try again.");
  }

  const passwordHash = await hashPassword(password);
  const client = new pg.Client({ connectionString: url });
  try {
    await client.connect();
    const { rows } = await client.query(
      `INSERT INTO "AdminUser" (email, "passwordHash", "updatedAt") VALUES ($1, $2, now())
       ON CONFLICT (email) DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "updatedAt" = now()
       RETURNING (xmax = 0) AS created`,
      [email, passwordHash],
    );
    const { rows: all } = await client.query(`SELECT email FROM "AdminUser" ORDER BY id`);
    console.log(rows[0]?.created ? `\n✓ Admin account made for ${email}.` : `\n✓ Password changed for ${email}. Open admin sessions are signed out.`);
    console.log(`  Admin accounts now: ${all.map((r) => r.email).join(", ")}`);
    console.log("  Sign in at yoursite.com/admin. ADMIN_EMAIL and ADMIN_PASSWORD are no longer used.\n");
  } catch (e) {
    if (String(e?.message).includes('relation "AdminUser" does not exist')) {
      console.error("\nThe database isn't set up yet. Run: npx prisma migrate deploy   (then npm run seed again)");
    } else {
      console.error("\nCouldn't save the account:", e?.message ?? e);
    }
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
}

main();
