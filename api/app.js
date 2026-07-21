// Load environnment variables from .env
import 'dotenv/config';

// Import NPM modules
import express from 'express';

// Import local modules
import cardTagRouter from './routes/card_tag.router.js';
import cardRouter from './routes/card.router.js';
import listRouter from './routes/list.router.js';
import tagRouter from './routes/tag.router.js';
import healthRouter from './routes/health.router.js';

import errorController from './controllers/ErrorController.js';

// Create Express app
const app = express();

// Pour parser le contenu des requetes en JSON
app.use(express.json());

app.use(healthRouter);

// Plug routes pour les listes on API
app.use(listRouter);

app.use(cardRouter);

app.use(tagRouter);

app.use(cardTagRouter);

// Route par défaut si aucune route n'a été trouvée
app.use(errorController.route404);

// Gestion des erreur
// Toutes les routes qui lancent une erreur gérées par ce controller
app.use(errorController.errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 oCoffee app started at http://localhost:${PORT}`);
});
