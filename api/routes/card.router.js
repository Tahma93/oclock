import { Router } from "express";

// import d'une instance de ProductController
import cardController from "../controllers/CardController.js"; 

import { validateId } from '../middlewares/common.middleware.js';

// TODO ajouter card middleware
import { validateCardCreate, validateCardUpdate } from '../middlewares/card.middleware.js';

const router = Router();

// requete HTTP GET
router.get("/cards/", cardController.getAll);

// requete HTTP GET
router.get("/cards/:id", validateId, cardController.getById);

// renvoyer toutes les Card qui appartiennent à une List
router.get("/lists/:id/cards", validateId, cardController.getByListId);

// requete HTTP POST
router.post("/cards", validateCardCreate, cardController.create);

// requete HTTP PATCH
router.patch("/cards/:id", validateId, validateCardUpdate, cardController.updateById);

// requete HTTP DELETE
router.delete("/cards/:id", validateId, cardController.deleteById);

export default router;
