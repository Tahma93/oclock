import { List, Card, Tag } from "../models/index.js";

import BaseController from "./BaseController.js";

class ListController extends BaseController {
  constructor() {
    // super ==> méthode pour appeler le constructeur de la classe parent
    super(List, "list");
  }

  // ==========================
  // Méthode getRequestOptions(req)
  // ==========================
  // Redéfinition de la méthode getRequestOptions de la classe parente BaseController
  // Le controleur va utiliser cette "version" de cette méthode lors de l'exécution des méthodes "getAll" et "getById".
  // -----------
  getRequestOptions(req) {
    // Tableau d'options à retourner, vide pour le moment
    const options = [];

    // si la requete n'a pas de variable include
    if (!req.query.include) {
      return options;
    }

    // include contient "cards"
    // on doit ajouter l'option pour retourner les lists + les cards
    if ("cards" === req.query.include) {
      const cardOption = { model: Card, as: "cards" };
      options.push(cardOption);
      return options;
    }

    // include contient "cards.tags"
    // on doit ajouter l'option pour retourner les listes + les cards + les tags
    if ("cards.tags" === req.query.include) {
      const cardTagOption = {
        model: Card, // inclu le modèle Card
        as: "cards",
        include: {
          model: Tag, // inclu le modèle Tag à partir de Card
          as: "tags",
          through: {
            attributes: [],
          },
        }
      };

      options.push(cardTagOption);
      return options;
    }

    return options;
  }
}

// Export de l'objet controller en entier
const myController = new ListController();
export default myController;
