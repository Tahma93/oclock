/**
 * ============================================
 * HOOKS MOCHA — cycle de vie des tests API
 * ============================================
 * Chargé via : mocha --require test.hook.js
 *
 * Les mochaHooks s'exécutent automatiquement autour de TOUS les tests *.spec.test.js
 * (tests fonctionnels / intégration).
 */
// createServer permet de lancer un serveur HTTP à partir d'une app Express
import { createServer } from "node:http";
import sequelize from "./models/sequelize-client.js";
// app contient routes + middlewares, mais ne démarre plus le serveur (c'est index.js en prod)
import app from "./app.js";

let server;

export const mochaHooks = {
    // Avant TOUTE la suite de tests (une seule fois)
    async beforeAll() {
        // Crée les tables en BDD de test (sync Sequelize)
        await sequelize.sync();
        // Lance le serveur de test sur le PORT de .env.test
        server = createServer(app);
        server.listen(process.env.PORT);
    },

    // Après TOUTE la suite de tests (une seule fois)
    async afterAll() {
        // Ferme le serveur HTTP
        await server.close();

        // Supprime toutes les tables de la BDD de test
        await sequelize.drop({ cascade: true, force: true });

        // Ferme le pool de connexions Sequelize
        await sequelize.close();
    },

    // Avant CHAQUE test (it) → BDD propre, pas d'effet de bord entre tests
    async beforeEach() {
        // Vide toutes les tables (garde la structure)
        await sequelize.truncate({ cascade: true, force: true });
    },
};
