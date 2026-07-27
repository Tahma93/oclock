import HttpError from "../utils/HttpError.js";

// Middleware commun pour valider un id dans l'URL
export function validateId(req, res, next) {
  // 1. Récupérer l'idList dans l'URL
  const id = Number(req.params.id);

  // 2. Si id est un entier et > 0
  if (Number.isInteger(id) && id > 0) {
    // ok appelle le middleware suivant
    // ne pas oublier le return !
    return next();
  }

  console.warn(`ERROR Middleware --> validateID id invalid`);

  // cas par défaut : ID invalide
  throw new HttpError("Id Invalid", 400);
}
