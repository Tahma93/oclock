import { User, Role } from "../models/index.js";
import HttpError from "../utils/HttpError.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";

class AuthController {
  registerUser = async (req, res, next) => {
    try {
      const { username, password } = req.body; // récupérer le body de le requête

      // cherche le user dans la BDD à partir de son username
      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        // username existe déjà, lancer une erreur
        throw new HttpError("Username existe déjà", 409);
      }

      // calculer le hash du mot de passe
      const hashedPassword = await argon2.hash(password);

      // enregistrer l'utilisateur dans la BDD avec le mot de passe hashé
      const newUser = await User.create({
        username,
        password: hashedPassword,
      });

      // 201 -> ressource created
      res.status(201).json({
        id: newUser.id,
        username: newUser.username,
        // XXX ne pas renvoyer le password dans la réponse!
      });
    } catch (error) {
      // attrape toutes les erreurs dans la fonction
      // FIXME traiter le cas où le username existe déjà --> renvoyer uniquement dans ce cas là un message plus explicite
      console.error(error.message); // affiche le message d'erreur
      // lancer une erreur qui sera gérée par le errorController
      throw new HttpError("Failed create user", 400);
    }
  };

  login = async (req, res, next) => {
    // 1. vérifier si l'utilisateur existe dans la BDD (chercher par son username)
    // 2. vérifier si son password est valide (correspondance entre son password et le hash stocké en BDD)
    // 3. calculer un token JWT
    // 4. envoyer le token dans la réponse

    try {
      const { username, password } = req.body; // récupérer le body de le requête

      // 1. cherche le user dans la BDD à partir de son username
      const foundUser = await User.findOne({ where: { username } });

      if (!foundUser) {
        // user n'existe pas, lancer une erreur
        throw new HttpError("user not found", 404);
      }

      // 2. password valide ? --> foundUser.password = hash de la BDD ; password = mot de passe en clair fournit par le client (req)
      if (!(await argon2.verify(foundUser.password, password))) {
        // password NOT match
        throw new HttpError("user invalide", 401);
      }

      // 3. calculer token JWT
      const token = jwt.sign(
        { user_id: foundUser.id },
        process.env.JWT_SECRET,
        { expiresIn: "1h" },
      );

      // 4. envoyer la réponse, body : { token: <le token> }
      res.status(200).json({ token });
    } catch (error) {
      console.error(error.message);
      throw new HttpError("Failed to login", 401); // 401 unauthorized
    }
  };

  getMe = async (req, res, next) => {
    // 1. chercher l'utilisateur dans la BDD par req.user_id
    // 2. renvoyer les données de l'utilisateur dans la réponse HTTP

    // version 1 : chercher l'utilisateur dans la BDD
    // puis construire un JSON de réponse avec uniquement id et username
    // const user = await User.findByPk(req.user_id);
    // const response = {
    //     id: user.id,
    //     username: user.username
    // }
    // res.status(200).json(response);

    // version 2 : récupérer de la BDD uniquement ce qui m'interesse
    // const user = await User.findByPk(req.user_id, {
    //   attributes: ["id", "username"], // indique à Sequelize quelles colonnes de la table on veut récupérer
    //   include: { // ajoute en plus les informations du modèle Role
    //     model: Role,
    //     as: "role", // User.role (alias de l'association entre User vers Role)
    //     attributes: ['name'] // dans la table Role, je veux que la colonne "name"
    //   }
    // });

    // version 3, renvoyer req.user calculé dans auth.middleware.js --> validateToken
    // user = {
    // "id": x,
    // "username": "...",
    // "role": {
    //    "name": "..."
    //  }
    // }
    res.status(200).json(req.user);
  };
}

const authController = new AuthController();
export default authController;
