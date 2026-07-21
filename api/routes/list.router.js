import { Router } from "express";

// import mainController from "./controllers/main-controller.js";

// import d'une instance de ProductController
import listController from "../controllers/ListController.js"; 

import { validateId } from '../middlewares/common.middleware.js';
import { validateListCreate, validateListUpdate } from '../middlewares/list.middleware.js';

const router = Router();

// requete HTTP GET
router.get("/lists/", listController.getAll);
// requete HTTP GET
router.get("/lists/:id", validateId, listController.getById);
// requete HTTP DELETE
router.delete("/lists/:id", validateId, listController.deleteById);
// requete HTTP POST
router.post("/lists", validateListCreate, listController.create);
// requete HTTP PATCH
router.patch("/lists/:id", validateId, validateListUpdate, listController.updateById);


export default router;
