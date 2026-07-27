// createServer permet de lancer un serveur en partant d'une app, d'une configuration
import { createServer } from "node:http";
import sequelize from "./models/sequelize-client.js";
// app ici ne lance plus le serveur, on l'a déplacé dans index.js
// Par contre il contient toute la configuration du serveur, donc les routes, les middleware etc
import app from "./app.js";

let server;

// Ici on met en place des "Hooks", des actions qui seront effectuées avant et apres les tests
export const mochaHooks = {
    // Avant tout les tests
    async beforeAll() {
        // On synchronise la BD (pour créer les tables)
        await sequelize.sync();
        // On crée le serveur a partir de la configuration dans app.js
        server = createServer(app);
        // et on lance le serveur sur le port spécifié
        server.listen(process.env.PORT);
    },

    // Apres tous les tests
    async afterAll() {

        // On ferme le serveur
        await server.close();

        //On supprime toute la DB
        await sequelize.drop({ cascade: true, force: true });

        // et on ferme la connexion a la DB
        await sequelize.close();
    },

    // Se lance avant chaque test
    async beforeEach() {
        await sequelize.truncate({ cascade: true, force: true });
    }
}