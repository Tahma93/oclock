import { Router } from "express";

import healthController from "../controllers/HealthController.js";

const router = Router();

router.get("/health", healthController.health);

export default router;
