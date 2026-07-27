import Joi from "joi";

import HttpError from "../utils/HttpError.js";

export function validateCardCreate(req, res, next) {
  // Schema du JSON attendu
  const createCardSchema = Joi.object({
    content: Joi.string().trim().min(3).max(2500).required(),
    position: Joi.number().integer().required(),
    color: Joi.string()
      .trim()
      .pattern(/^#[0-9a-fA-F]{6}$/), // color 7 char : #....... not required in BDD
    list_id: Joi.number().integer().positive().required(), // id dans BDD, donc toujours > 0
  });

  const { error, value } = createCardSchema.validate(req.body);

  if (error) {
    // ERROR le JSON de la request n'est pas valide !
    // Erreur => lance une nouvelle erreur, elle sera attrapée par le middleware de gestion des erreurs
    // Equivalent de : return next(new HttpError(validation.error, 400));
    throw new HttpError(error.message, 400);
  }

  // Je ne suis pas rentré dans le IF, le body est valide donc j'appel le middleware suivant
  next();
}

export function validateCardUpdate(req, res, next) {
  // pour les user, uniquement l'attribut position
  let updateCardSchema = Joi.object({
    position: Joi.number().integer(),
    list_id: Joi.number().integer().positive(), // id dans BDD, donc toujours > 0
  }).or('position', 'list_id');

  // req.user est injecté depuis auth.middleware.js --> validateToken
  // req.user = {
  // "id": x,
  // "username": "...",
  // "role": {
  //    "name": "..."
  //  }
  // }

  if ("admin" === req.user.role.name) {
    // pour les admin --> tous les champs de Card
    updateCardSchema = Joi.object({
      position: Joi.number().integer(),
      content: Joi.string().trim().min(3).max(2500),
      color: Joi.string()
        .trim()
        .pattern(/^#[0-9a-fA-F]{6}$/), // color 7 char : #....... not required in BDD
      list_id: Joi.number().integer().positive(), // id dans BDD, donc toujours > 0
    }).or("content", "position", "color", "list_id"); // or --> l'un ou l'autre ou les deux : https://joi.dev/api/18.x.x#objectorpeers-options
  }

  const { error, value } = updateCardSchema.validate(req.body);

  if (error) {
    // ERROR le JSON de la request n'est pas valide !
    // Erreur => lance une nouvelle erreur, elle sera attrapée par le middleware de gestion des erreurs
    // Equivalent de : return next(new HttpError(validation.error, 400));
    console.warn(`ERROR Middleware --> validateCardUpdate: ${error.message}`);
    throw new HttpError(error.message, 400);
  }

  // Je ne suis pas rentré dans le IF, le body est valide donc j'appel le middleware suivant
  next();
}
