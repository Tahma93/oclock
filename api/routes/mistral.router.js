import { Router } from "express";

// import d'une instance de ProductController
import mistralController from "../controllers/MistralController.js"; 

import { validatePrompt, validateSpellcheck, validateTranslator } from '../middlewares/mistral.middleware.js';

import { isAllowed } from '../middlewares/auth.middleware.js'

const router = Router();

router.post("/prompt", isAllowed(), validatePrompt, mistralController.prompt);

router.post("/spellcheck", isAllowed(), validateSpellcheck, mistralController.spellcheck);

router.post("/translate", isAllowed(), validateTranslator, mistralController.translator);


export default router;
