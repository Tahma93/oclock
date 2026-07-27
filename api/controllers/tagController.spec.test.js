/**
 * ============================================
 * TESTS FONCTIONNELS (intégration API) — Tags
 * ============================================
 * On ne teste PAS une fonction isolée : on passe par HTTP (fetch)
 * vers le serveur Express lancé par test.hook.js.
 * Ça vérifie routes + middlewares (auth, Joi) + contrôleur + BDD.
 *
 * Prérequis Mocha (package.json) :
 *   --require test.env.js   → charge .env.test + NODE_ENV=test
 *   --require test.hook.js  → sync BDD, démarre le serveur, truncate entre chaque test
 * auth.helper.js            → recrée admin + membre + JWT avant chaque test
 */
import { describe, it } from "mocha";
import { expect } from "chai";
import { Tag, Card, List } from "../models/index.js";
// JWT pré-générés : userToken = admin, memberToken = simple user
import { userToken, memberToken } from "../tests/integration/auth.helper.js";

// URL de base du serveur de test (PORT vient de .env.test)
const apiBaseUrl = `http://localhost:${process.env.PORT}`;

/**
 * Construit les headers HTTP pour les requêtes authentifiées.
 * @param {string} token - JWT à envoyer (admin par défaut)
 * @param {boolean} withJson - true pour POST/PATCH (Content-Type: application/json)
 */
function authHeaders(token = userToken, withJson = false) {
    const headers = {
        // Sans ce header Authorization, isAllowed() renvoie 401
        Authorization: `Bearer ${token}`,
    };
    if (withJson) {
        headers["Content-Type"] = "application/json";
    }
    return headers;
}

/**
 * Convertit une instance Sequelize en plain object JSON.
 * Nécessaire pour comparer avec deep.equal : les dates deviennent des strings ISO,
 * comme dans la réponse HTTP de l'API.
 */
function json(modelInstance) {
    return JSON.parse(JSON.stringify(modelInstance.toJSON()));
}

// describe = suite de tests regroupés par thème / endpoint
describe("Tags endpoint", () => {

    // ---------- GET /tags ----------
    describe("[GET] /tags", () => {
        it("should return all tags", async () => {
            // Arrange : préparer la BDD
            const tag0 = await Tag.create({ name: "Tag0" });
            const tag1 = await Tag.create({ name: "Tag1" });

            // Act : appeler l'API
            const response = await fetch(`${apiBaseUrl}/tags/`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);

            // tags = tableau JSON renvoyé par l'API
            const tags = await response.json();

            expect(tags).to.have.lengthOf(2);
            expect(tags).to.deep.include(json(tag0));
            expect(tags).to.deep.include(json(tag1));
        });

        it("should return an empty array when there is no tag", async () => {
            // Table vide après truncate → []
            const response = await fetch(`${apiBaseUrl}/tags/`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal([]);
        });

        it("should return 401 without token", async () => {
            // Pas de header Authorization → middleware auth
            const response = await fetch(`${apiBaseUrl}/tags/`);

            expect(response.status).to.equal(401);
            const body = await response.json();
            expect(body.message).to.equal("Authorization token missing or invalid");
        });
    });

    // ---------- GET /tags/:id ----------
    describe("[GET] /tags/:id", () => {
        it("should return one tag", async () => {
            const tag = await Tag.create({ name: "tag" });

            // Toujours utiliser tag.id : après truncate les ids auto-incrémentés changent
            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal(json(tag));
        });

        it("should return 404 when tag does not exist", async () => {
            // Id inexistant → HttpError dans BaseController.getById
            const response = await fetch(`${apiBaseUrl}/tags/99999`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("tag Not Found");
        });

        it("should return 400 when id is invalid", async () => {
            // validateId refuse les ids non numériques
            const response = await fetch(`${apiBaseUrl}/tags/abc`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(400);
            const body = await response.json();
            expect(body.message).to.equal("Id Invalid");
        });
    });

    // ---------- GET /cards/:id/tags (tags d'une carte) ----------
    describe("[GET] /cards/:id/tags", () => {
        it("should return tags belonging to a card", async () => {
            // Une Card a besoin d'une List (FK list_id)
            const list = await List.create({ title: "Liste test", position: 1 });
            const card = await Card.create({
                content: "Carte test",
                position: 1,
                list_id: list.id,
            });
            const tag0 = await Tag.create({ name: "Urgent", color: "#ff0000" });
            const tag1 = await Tag.create({ name: "Backend", color: "#00ff00" });
            // Association N-N via la table pivot card_has_tag
            await card.addTags([tag0, tag1]);

            const response = await fetch(`${apiBaseUrl}/cards/${card.id}/tags`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            const tags = await response.json();

            expect(tags).to.have.lengthOf(2);
            // Les tags renvoyés n'incluent pas la table pivot (through.attributes = [])
            expect(tags.map((t) => t.name)).to.have.members(["Urgent", "Backend"]);
        });

        it("should return an empty array when card has no tags", async () => {
            const list = await List.create({ title: "Liste vide", position: 1 });
            const card = await Card.create({
                content: "Sans tags",
                position: 1,
                list_id: list.id,
            });

            const response = await fetch(`${apiBaseUrl}/cards/${card.id}/tags`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal([]);
        });

        it("should return 404 when card does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/cards/99999/tags`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("Card not found");
        });
    });

    // ---------- POST /tags (création — réservé admin) ----------
    describe("[POST] /tags", () => {
        it("should create one tag", async () => {
            const body = {
                name: "Nouveau Tag",
            };

            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true), // admin + JSON
                // Contenu de la request doit être transformé en chaîne avec JSON.stringify
                // Envoyer un objet JS directement ne fonctionne pas avec fetch
                body: JSON.stringify(body),
            });

            // 201 Created = ressource créée
            expect(response.status).to.equal(201);

            const createdTag = await response.json();
            expect(createdTag.name).to.equal("Nouveau Tag");
            // Couleur par défaut définie sur le modèle Tag
            expect(createdTag.color).to.equal("#ffffff");
        });

        it("should create a tag with a custom color", async () => {
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "Tag couleur", color: "#1a2b3c" }),
            });

            expect(response.status).to.equal(201);
            const createdTag = await response.json();
            expect(createdTag.name).to.equal("Tag couleur");
            expect(createdTag.color).to.equal("#1a2b3c");
        });

        it("should return 400 when name is missing", async () => {
            // Joi : name est required
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ color: "#ffffff" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when name is too short", async () => {
            // Joi : name.min(3) (ou règle équivalente du middleware tag)
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "ab" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when color is invalid", async () => {
            // Joi : color doit être un hex (#rrggbb), pas un nom CSS
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "Tag invalide", color: "red" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 403 when user is not admin", async () => {
            // isAllowed('admin') → un membre simple n'a pas le droit de créer
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(memberToken, true),
                body: JSON.stringify({ name: "Interdit" }),
            });

            expect(response.status).to.equal(403);
            const body = await response.json();
            expect(body.message).to.equal("Forbidden");
        });
    });

    // ---------- PATCH /tags/:id ----------
    describe("[PATCH] /tags/:id", () => {
        it("should update tag name", async () => {
            const tag = await Tag.create({ name: "Ancien nom" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "Nouveau nom" }),
            });

            expect(response.status).to.equal(200);
            const updatedTag = await response.json();
            expect(updatedTag.name).to.equal("Nouveau nom");
            expect(updatedTag.id).to.equal(tag.id);
        });

        it("should update tag color", async () => {
            const tag = await Tag.create({ name: "Tag coloré", color: "#ffffff" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ color: "#abcdef" }),
            });

            expect(response.status).to.equal(200);
            const updatedTag = await response.json();
            expect(updatedTag.color).to.equal("#abcdef");
            // Le name ne doit pas avoir changé
            expect(updatedTag.name).to.equal("Tag coloré");
        });

        it("should return 404 when tag does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/tags/99999`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "Inexistant" }),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            // Message issu de BaseController.updateById
            expect(body.message).to.equal("Aucun tag modifié");
        });

        it("should return 400 when body has neither name nor color", async () => {
            // Joi .or("name", "color") : au moins un des deux champs requis
            const tag = await Tag.create({ name: "Tag patch" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({}),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when color is invalid", async () => {
            const tag = await Tag.create({ name: "Tag patch color" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ color: "#xyz" }),
            });

            expect(response.status).to.equal(400);
        });
    });

    // ---------- DELETE /tags/:id (réservé admin) ----------
    describe("[DELETE] /tags/:id", () => {
        it("should delete one tag", async () => {
            const tag = await Tag.create({ name: "A supprimer" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            // 204 No Content : succès sans body
            expect(response.status).to.equal(204);

            // Double vérif côté BDD : la ligne a bien disparu
            const deleted = await Tag.findByPk(tag.id);
            expect(deleted).to.be.null;
        });

        it("should return 404 when tag does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/tags/99999`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("tag Not Found");
        });

        it("should return 400 when id is invalid", async () => {
            // id = 0 est refusé par validateId
            const response = await fetch(`${apiBaseUrl}/tags/0`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            expect(response.status).to.equal(400);
            const body = await response.json();
            expect(body.message).to.equal("Id Invalid");
        });

        it("should return 403 when user is not admin", async () => {
            const tag = await Tag.create({ name: "Protege" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "DELETE",
                headers: authHeaders(memberToken),
            });

            expect(response.status).to.equal(403);
            const body = await response.json();
            expect(body.message).to.equal("Forbidden");
        });
    });
});
