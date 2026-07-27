// Load environnment variables from .env
import 'dotenv/config';

// Import NPM modules
import cors from 'cors';
import express from 'express';
import { xss } from 'express-xss-sanitizer';

// Import local modules
import authRouter from './routes/auth.router.js';
import cardRouter from './routes/card.router.js';
import cardTagRouter from './routes/card_tag.router.js';
import healthRouter from './routes/health.router.js';
import listRouter from './routes/list.router.js';
import tagRouter from './routes/tag.router.js';
import mistralRouter from './routes/mistral.router.js';

import errorController from './controllers/ErrorController.js';

import { validateToken } from './middlewares/auth.middleware.js';

// Create Express app
const app = express();

// Pour parser le contenu des requetes en JSON
app.use(express.json());

// Ajoute des entêtes de réponses CORS pour indiquer "j'autorise le partage des données avec http://localhost:5173"
app.use(cors({ origin: 'http://localhost:5173' }));

app.use(xss()); // supprime le code html / JS dans les input

app.use(healthRouter);

app.use(authRouter);

app.use(validateToken); // toutes les routes déclarées après cette ligne nécessitent un token pour s'exécuter

// Plug routes pour les listes on API
app.use(listRouter);

app.use(cardRouter);

app.use(tagRouter);

app.use(cardTagRouter);

app.use(mistralRouter);

// Route par défaut si aucune route n'a été trouvée
app.use(errorController.route404);

// Gestion des erreur
// Toutes les routes qui lancent une erreur gérées par ce controller
app.use(errorController.errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 oKanban app started at http://localhost:${PORT}`);
});
