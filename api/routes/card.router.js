import { Router } from "express";

// import d'une instance de ProductController
import cardController from "../controllers/CardController.js"; 

import { validateId } from '../middlewares/common.middleware.js';

// TODO ajouter card middleware
import { validateCardCreate, validateCardUpdate } from '../middlewares/card.middleware.js';

import { isAllowed } from "../middlewares/auth.middleware.js";

const router = Router();

// requete HTTP GET
router.get("/cards/", isAllowed(), cardController.getAll);

// requete HTTP GET
router.get("/cards/:id", isAllowed(), validateId, cardController.getById);

// renvoyer toutes les Card qui appartiennent à une List
router.get("/lists/:id/cards", isAllowed(), validateId, cardController.getByListId);

// requete HTTP POST
router.post("/cards", isAllowed('admin'), validateCardCreate, cardController.create);

// requete HTTP PATCH
router.patch("/cards/:id", isAllowed(), validateId, validateCardUpdate, cardController.updateById);

// requete HTTP DELETE
router.delete("/cards/:id", isAllowed('admin'), validateId, cardController.deleteById);

export default router;
