import { Router } from "express";

// import d'une instance de ProductController
// productController est une instance de la classe ProductController
// import TagController from "../controllers/Tag.controller.js";
import tagController from "../controllers/TagController.js";

// import middleware pour valider les données
import { validateId } from "../middlewares/common.middleware.js";
import {
  validateTagCreate,
  validateTagUpdate,
} from "../middlewares/tag.middleware.js";

import { isAllowed } from "../middlewares/auth.middleware.js";

const router = Router();

// Get tags
// préfixe /tags et configuré dans app.js
router.get("/tags/", isAllowed(), tagController.getAll);

router.get("/tags/:id", isAllowed(), validateId, tagController.getById);

// renvoyer tous les Tag appartiennent à une Card
router.get("/cards/:id/tags", isAllowed(), validateId, tagController.getByCardId);

router.post("/tags/", isAllowed('admin'), validateTagCreate, tagController.create);

router.patch("/tags/:id", isAllowed(), validateId, validateTagUpdate, tagController.updateById);

router.delete("/tags/:id", isAllowed('admin'), validateId, tagController.deleteById);

export default router;
