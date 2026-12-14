// Prisma settings. The database address comes from DATABASE_URL (in .env.local on your computer,
// or in your host's environment variables). Setting up tables needs a direct connection, so when the
// host also gives a direct (unpooled) address, that one is used here. The site itself uses DATABASE_URL.
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "" },
});
