// Utiliser le controller parent uniquement au E04
class HealthController {
  constructor() {}

  health = async (req, res, next) => {
    res.status(200).json("ok");
  };
}

const myController = new HealthController();

export default myController;
