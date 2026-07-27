import HttpError from "../utils/HttpError.js";
import jwt from "jsonwebtoken";
import Joi from "joi"; // https://joi.dev/api/18.x.x
import { User, Role } from "../models/index.js";

export function validateUser(req, res, next) {
  // 1. on utilise Joi pour valider le contenu du JSON bady pour la requête
  // Définition du JSON attendu
  const schema = Joi.object({
    username: Joi.string().alphanum().min(3).max(60).required(),
    password: Joi.string()
      .pattern(new RegExp("^[a-zA-Z0-9]{8,30}$"))
      .required(),
  });

  // 2. Validation du JSON body de la requête
  const { error, value } = schema.validate(req.body);

  // 3. s'il y a une erreur, on lance un exception qui sera capturée par le error controller
  if (error) {
    console.error(error.message); // affiche dans le terminal le message d'erreur pour le dev et l'admin système
    throw new HttpError("Username or password invalid", 400); // renvois un message "simple" pour le client / pirate
  }

  // Ici tout est ok, on passe au middleware suivant
  next();
}

export async function validateToken(req, res, next) {
  // 1. Dans l'entête de la requête HTTP, on attend ==> "Authorization": "Bearer <token>"
  // Donc, dans les entêtes de la requête, prendre la valeur de la clé "authorization"
  // Valeur attendue : "Bearer <token>"
  const bearerToken = req.headers.authorization;

  // 2. Vérifier que bearerToken n'est pas null et qu'il commence par la string "Bearer "
  if (!bearerToken || !bearerToken.startsWith("Bearer ")) {
    // Pas de authorization OU pas de bearer ==> lance une erreur 401 unauthorized qui sera attrapée par le errorHandler
    throw new HttpError("Authorization token missing or invalid", 401);
  }

  // 3. bearerToken n'est pas null et commence par "Bearer "
  // Découper la string autour de l'espace " " et prendre la deuxième partie : tableau index 1
  // valeur attendue : le token ) vérifier
  const token = bearerToken.split(" ")[1];

  // 4. Utiliser JWT pour vérifier le token. Doc : https://www.npmjs.com/package/jsonwebtoken
  let tokenPayload;
  jwt.verify(token, process.env.JWT_SECRET, function (err, decodedPayload) {
    // fonction anonyme (callback) passée en arguement de la fonction verify
    // code de la fonction anonyme
    // qui appel cette fonction ? --> le code de verify
    // err --> le message d'erreur si le token est invalide
    // decoded --> la payload du token
    if (err) {
      console.log(err);
      throw new HttpError("Authorization token missing or invalid", 401);
    }

    // token valide !
    // decoded contient la payload JSON ! Exemple : { user_id: 1, iat: 1765709324, exp: 1765712924 }
    // 5. Transmettre le user_id au controller pour qu'il puisse répondre à la requête
    // La seule solution est d'ajouter user_id dans l'objet req (la requête HTTP)

    // XXX copier decoded dans tokenData
    // req.user_id = decoded.user_id;
    tokenPayload = decodedPayload;
  });

  // XXX rechercher le user --> s'il n'existe pas 401
  // si le user existe, l'injecter dans req
  const user = await User.findByPk(tokenPayload.user_id, {
    attributes: ["id", "username"],
    include: {
      model: Role,
      as: "role",
      attributes: ["name"],
    },
  });

  if (!user) {
    throw new HttpError("User not found", 401); // 401 unauthorized
  }

  // user = {
  // "id": x,
  // "username": "...",
  // "role": {
  //    "name": "..."
  //  }
  // }

  // injecter tout l'objet user dans la requete
  req.user = user;

  next();
}

// une fonction qui construit un middleware et le retourne !
// --> return (req, res, next) => { ... }
// --> le comportement du middleware dépend de la valeur de requiredRole
// c'est une fonction qui retourne des middleware --> à utiliser avec des () pour qu'elle s'exécute
// isAllowed() retourne un middleware qui autorise l'accès à user + admin
// isAllowed('admin') retourne un middleware qui autorise uniquement admin
export function isAllowed(requiredRole = "user") {
  return (req, res, next) => { // la fonction isAllowed retourne un middleware !
    const userRole = req.user.role.name;

    // si userRole est admin ou userRole égale le role requis
    if ("admin" === userRole || userRole === requiredRole) {
      return next(); // appel le contrôleur suivant
    }

    // Par défaut tout est refusé
    throw new HttpError("Forbidden", 403);
  };
}