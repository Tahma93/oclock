import { Router } from "express";

import healthController from "../controllers/HealthController.js";

const router = Router();

// préfixe /lists et configuré dans app.js
router.get("/health", healthController.health);

export default router;
