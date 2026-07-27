import "dotenv/config";
import HttpError from "../utils/HttpError.js";

class MistralController {
  #sendToMistral = async (url, request) => {
    const jsonBody = {
      model: process.env.MISTRAL_MODEL,
      messages: [
        {
          content: request,
          role: "user",
        },
      ],
    };

    const httpResponse = await fetch(`${process.env.MISTRAL_BASE_URL}${url}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(jsonBody),
    });

    if (!httpResponse.ok) {
      if(429 === httpResponse.status && 'Too Many Requests' === httpResponse.status) {
        return "==> !! Too many request !! <== ";
      }
      
      console.error(httpResponse);
      throw new HttpError("Impossible to fetch mistral :/", 500);
    }

    const data = await httpResponse.json();

    return data.choices[0].message.content.trim().replaceAll(/[*"]/g, "");
  };

  #filterResponse = (response) => {
    const resultat = response.match(/__(.*?)__/);

    if (resultat) {
      return resultat[1]; // L'index 1 contient ce qui est entre parenthèses
    }

    return response;
  };

  prompt = async (req, res, next) => {
    const response = await this.#sendToMistral(
      "/chat/completions",
      req.body.prompt,
    );

    res.status(200).json(response);
  };

  spellcheck = async (req, res, next) => {
    const prompt = `Corrige les fautes d’orthographe et de grammaire du texte suivant. Entour le texte corrigé par __ avant et après : ${req.body.text}`;

    const response = await this.#sendToMistral("/chat/completions", prompt);

    res.status(200).json(this.#filterResponse(response.trim()));
  };

  translator = async (req, res, next) => {
    const prompt = `Traduis le text suivant dans la langue ${req.body.lang}. Entour le texte traduis par __ avant et après : ${req.body.text}`;

    const response = await this.#sendToMistral("/chat/completions", prompt);

    res.status(200).json(this.#filterResponse(response.trim()));
  };
}

const myController = new MistralController();
export default myController;
