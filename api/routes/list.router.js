import { Router } from "express";

// import mainController from "./controllers/main-controller.js";

// import d'une instance de ProductController
import listController from "../controllers/ListController.js"; 

import { validateId } from '../middlewares/common.middleware.js';
import { validateListCreate, validateListUpdate, validateListUpdatePosition } from '../middlewares/list.middleware.js';

import { isAllowed } from "../middlewares/auth.middleware.js";

const router = Router();

// requete HTTP GET
router.get("/lists/", isAllowed(), listController.getAll);
// requete HTTP GET
router.get("/lists/:id", isAllowed(), validateId, listController.getById);
// requete HTTP DELETE
router.delete("/lists/:id", isAllowed('admin'), validateId, listController.deleteById);
// requete HTTP POST
router.post("/lists", isAllowed('admin'), validateListCreate, listController.create);

// requete HTTP PATCH
router.patch("/lists/:id/position", isAllowed(), validateId, validateListUpdatePosition, listController.updateById);
router.patch("/lists/:id", isAllowed('admin'), validateId, validateListUpdate, listController.updateById);


export default router;
