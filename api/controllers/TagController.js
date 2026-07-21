// import CoreController from './CoreController.js';
import { List, Card, Tag } from "../models/index.js";
import HttpError from "../utils/HttpError.js";
import BaseController from "./BaseController.js";

class TagController extends BaseController {
  constructor() {
    super(Tag, "tag");
  }

  getByCardId = async (req, res, next) => {
    const cardId = req.params.id;

    const card = await Card.findByPk(req.params.id, {
      include: {
        model: Tag,
        as: "tags",
        through: {
          attributes: [],
        },
      },
    });

    if(!card) {
      throw new HttpError("Card not found", 404);
    }

    // Renvois la réponse code 200 avec tous les résultats de la requete SQL au format JSON
    res.status(200).json(card.tags);
  };
}

const myController = new TagController();
export default myController;
