import { resolve } from 'node:path';
import { cwd } from "node:process";
import { config } from 'dotenv';


// En gros, ca permet de préciser au serveur de test d'aller chercher les variable d'env dans le .env.test et pas le .env tout court
config({ path: resolve(cwd(), ".env.test") });

// Désactive les logs SQL Sequelize pendant les tests
process.env.NODE_ENV ??= "test";