/**
 * ============================================
 * ENVIRONNEMENT DE TEST
 * ============================================
 * Chargé en premier via : mocha --require test.env.js
 *
 * Charge .env.test (PORT, DATABASE_URL, JWT_SECRET dédiés aux tests)
 * au lieu du .env de développement / production.
 */
import { resolve } from "node:path";
import { cwd } from "node:process";
import { config } from "dotenv";

// path explicite vers .env.test (pas le .env par défaut)
config({ path: resolve(cwd(), ".env.test") });

// NODE_ENV=test → sequelize-client désactive les logs SQL pendant les tests
process.env.NODE_ENV ??= "test";
