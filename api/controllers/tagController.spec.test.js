import { describe, it } from "mocha";
import { expect } from "chai";
import { Tag, Card, List } from "../models/index.js";
// J'importe les JWT pour authentifier mes requetes d'API
import { userToken, memberToken } from "../tests/integration/auth.helper.js";

const apiBaseUrl = `http://localhost:${process.env.PORT}`;

function authHeaders(token = userToken, withJson = false) {
    const headers = {
        // Bien penser à mettre le token JWT dans la requete pour passer les middleware d'auth
        Authorization: `Bearer ${token}`,
    };
    if (withJson) {
        headers["Content-Type"] = "application/json";
    }
    return headers;
}

function json(modelInstance) {
    return JSON.parse(JSON.stringify(modelInstance.toJSON()));
}

describe("Tags endpoint", () => {

    describe("[GET] /tags", () => {
        it("should return all tags", async () => {
            const tag0 = await Tag.create({ name: "Tag0" });
            const tag1 = await Tag.create({ name: "Tag1" });

            const response = await fetch(`${apiBaseUrl}/tags/`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);

            // tags ici est un tableau qu'on récupère depuis l'API
            const tags = await response.json();

            expect(tags).to.have.lengthOf(2);
            expect(tags).to.deep.include(json(tag0));
            expect(tags).to.deep.include(json(tag1));
        });

        it("should return an empty array when there is no tag", async () => {
            const response = await fetch(`${apiBaseUrl}/tags/`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal([]);
        });

        it("should return 401 without token", async () => {
            const response = await fetch(`${apiBaseUrl}/tags/`);

            expect(response.status).to.equal(401);
            const body = await response.json();
            expect(body.message).to.equal("Authorization token missing or invalid");
        });
    });

    describe("[GET] /tags/:id", () => {
        it("should return one tag", async () => {
            const tag = await Tag.create({ name: "tag" });

            // On utilise tag.id dynamiquement (les ids ne sont pas garantis après un truncate)
            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal(json(tag));
        });

        it("should return 404 when tag does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/tags/99999`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("tag Not Found");
        });

        it("should return 400 when id is invalid", async () => {
            const response = await fetch(`${apiBaseUrl}/tags/abc`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(400);
            const body = await response.json();
            expect(body.message).to.equal("Id Invalid");
        });
    });

    describe("[GET] /cards/:id/tags", () => {
        it("should return tags belonging to a card", async () => {
            const list = await List.create({ title: "Liste test", position: 1 });
            const card = await Card.create({
                content: "Carte test",
                position: 1,
                list_id: list.id,
            });
            const tag0 = await Tag.create({ name: "Urgent", color: "#ff0000" });
            const tag1 = await Tag.create({ name: "Backend", color: "#00ff00" });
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

    describe("[POST] /tags", () => {
        it("should create one tag", async () => {
            const body = {
                name: "Nouveau Tag",
            };

            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                // Contenu de la request doit etre transformé en chaine de charactere avec JSON.stringify
                // Envoyer un object directement ne fonctionne pas
                body: JSON.stringify(body),
            });

            expect(response.status).to.equal(201);

            const createdTag = await response.json();
            expect(createdTag.name).to.equal("Nouveau Tag");
            // couleur par défaut du modèle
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
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ color: "#ffffff" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when name is too short", async () => {
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "ab" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when color is invalid", async () => {
            const response = await fetch(`${apiBaseUrl}/tags`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ name: "Tag invalide", color: "red" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 403 when user is not admin", async () => {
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
            expect(body.message).to.equal("Aucun tag modifié");
        });

        it("should return 400 when body has neither name nor color", async () => {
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

    describe("[DELETE] /tags/:id", () => {
        it("should delete one tag", async () => {
            const tag = await Tag.create({ name: "A supprimer" });

            const response = await fetch(`${apiBaseUrl}/tags/${tag.id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            expect(response.status).to.equal(204);

            // Vérifie que le tag n'existe plus en BDD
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
