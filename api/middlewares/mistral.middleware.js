import Joi from 'joi';

import HttpError from '../utils/HttpError.js';


export function validatePrompt(req, res, next) {

	// Schema du JSON attendu
	const promptSchema = Joi.object({
		prompt: Joi.string().required(),
	});

	const validation = promptSchema.validate(req.body)

	if (validation.error) {
		// ERROR le JSON de la request n'est pas valide !
		// Erreur => lance une nouvelle erreur, elle sera attrapée par le middleware de gestion des erreurs
		// Equivalent de : return next(new HttpError(validation.error, 400));
		throw new HttpError(validation.error, 400);
	}

	// Je ne suis pas rentré dans le IF, le body est valide donc j'appel le middleware suivant
	next();
}




export function validateSpellcheck(req, res, next) {

	// Schema du JSON attendu
	const spellcheckSchema = Joi.object({
		text: Joi.string().required()
	});

	const validation = spellcheckSchema.validate(req.body)

	if (validation.error) {
		// ERROR le JSON de la request n'est pas valide !
		// Erreur => lance une nouvelle erreur, elle sera attrapée par le middleware de gestion des erreurs
		// Equivalent de : return next(new HttpError(validation.error, 400));
		throw new HttpError(validation.error, 400);
	}

	// Je ne suis pas rentré dans le IF, le body est valide donc j'appel le middleware suivant
	next();
}



export function validateTranslator(req, res, next) {

	// Schema du JSON attendu
	const translatorSchema = Joi.object({
		text: Joi.string().required(),
		lang: Joi.string().length(2).required(),
	});

	const validation = translatorSchema.validate(req.body)

	if (validation.error) {
		// ERROR le JSON de la request n'est pas valide !
		// Erreur => lance une nouvelle erreur, elle sera attrapée par le middleware de gestion des erreurs
		// Equivalent de : return next(new HttpError(validation.error, 400));
		throw new HttpError(validation.error, 400);
	}

	// Je ne suis pas rentré dans le IF, le body est valide donc j'appel le middleware suivant
	next();
}