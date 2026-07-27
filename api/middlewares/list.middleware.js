import HttpError from "../utils/HttpError.js";

import Joi from "joi"; // https://joi.dev/api/18.x.x

export function validateListCreate(req, res, next) {
  // 1. on utilise Joi pour valider le contenu du JSON bady pour la requête
  // Définition du JSON attendu
  const schema = Joi.object({
    // on essaye de se calquer sur les contraintes de la BDD
    // ici on peut même rajouter une longueur min pour le titre
    title: Joi.string().trim().min(3).max(250).required(),

    position: Joi.number().required(),
  });

  // 2. Validation du JSON body de la requête
  const { error, value } = schema.validate(req.body);

  // 3. s'il y a une erreur, on lance un exception qui sera capturée par le error controller
  if (error) {
    throw new HttpError(error.message, 400);
  }

  // Ici tout est ok, on passe au middleware suivant
  next();
}

// Middleware pour valider le body d'une request PATCH
export function validateListUpdate(req, res, next) {
  // 1. on utilise Joi pour valider le contenu du JSON bady pour la requête
  // Définition du JSON attendu
  const schema = Joi.object({
    // on essaye de se calquer sur les contraintes de la BDD
    // ici on peut même rajouter une longueur min pour le titre
    title: Joi.string().trim().min(3).max(250),

    position: Joi.number(),
  }).or("title", "position"); // or --> l'un ou l'autre ou les deux : https://joi.dev/api/18.x.x#objectorpeers-options

  // 2. Validation du JSON body de la requête
  const { error, value } = schema.validate(req.body);

  // 3. s'il y a une erreur, on lance un exception qui sera capturée par le error controller
  if (error) {
    console.warn(`ERROR Middleware --> validateListUpdate: ${error.message}`)
    throw new HttpError(error.message, 400);
  }

  // Ici tout est ok, on passe au middleware suivant
  next();
}

// Middleware pour valider le body d'une request PATCH
export function validateListUpdatePosition(req, res, next) {
  // 1. on utilise Joi pour valider le contenu du JSON bady pour la requête
  // Définition du JSON attendu
  const schema = Joi.object({
    position: Joi.number().required(),
  })

  // 2. Validation du JSON body de la requête
  const { error, value } = schema.validate(req.body);

  // 3. s'il y a une erreur, on lance un exception qui sera capturée par le error controller
  if (error) {
    console.warn(`ERROR Middleware --> validateListUpdatePosition: ${error.message}`)
    throw new HttpError(error.message, 400);
  }

  // Ici tout est ok, on passe au middleware suivant
  next();
}