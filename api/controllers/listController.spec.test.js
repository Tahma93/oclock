/**
 * ============================================
 * TESTS FONCTIONNELS (intégration API) — Lists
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
import { List, Card, Tag } from "../models/index.js";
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
describe("Lists endpoint", () => {

    // ---------- GET /lists (lecture de toutes les listes) ----------
    describe("[GET] /lists", () => {
        it("should return all lists", async () => {
            // Arrange : on prépare la BDD (truncate déjà fait dans beforeEach)
            const list0 = await List.create({ title: "Liste 1", position: 1 });
            const list1 = await List.create({ title: "Liste 2", position: 2 });

            // Act : on appelle l'API comme le ferait le front
            const response = await fetch(`${apiBaseUrl}/lists/`, {
                headers: authHeaders(),
            });

            // Assert : status HTTP + contenu du body
            expect(response.status).to.equal(200);

            const lists = await response.json();

            expect(lists).to.have.lengthOf(2);
            // deep.include : vérifie que chaque liste créée est bien dans la réponse
            expect(lists).to.deep.include(json(list0));
            expect(lists).to.deep.include(json(list1));
        });

        it("should return an empty array when there is no list", async () => {
            // Aucune List.create → la table est vide après truncate
            const response = await fetch(`${apiBaseUrl}/lists/`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal([]);
        });

        it("should return 401 without token", async () => {
            // Requête volontairement sans Authorization → middleware auth
            const response = await fetch(`${apiBaseUrl}/lists/`);

            expect(response.status).to.equal(401);
            const body = await response.json();
            expect(body.message).to.equal("Authorization token missing or invalid");
        });

        it("should return lists with cards when include=cards", async () => {
            // Test de getRequestOptions() : query ?include=cards charge les cartes liées
            const list = await List.create({ title: "Liste avec cards", position: 1 });
            await Card.create({ content: "Carte 1", position: 1, list_id: list.id });
            await Card.create({ content: "Carte 2", position: 2, list_id: list.id });

            const response = await fetch(`${apiBaseUrl}/lists/?include=cards`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            const lists = await response.json();

            expect(lists).to.have.lengthOf(1);
            expect(lists[0].cards).to.have.lengthOf(2);
            expect(lists[0].cards.map((c) => c.content)).to.have.members(["Carte 1", "Carte 2"]);
        });

        it("should return lists with cards and tags when include=cards.tags", async () => {
            // include imbriqué : listes → cards → tags (many-to-many)
            const list = await List.create({ title: "Liste complète", position: 1 });
            const card = await Card.create({ content: "Carte taguée", position: 1, list_id: list.id });
            const tag = await Tag.create({ name: "Urgent", color: "#ff0000" });
            await card.addTag(tag); // association Sequelize N-N

            const response = await fetch(`${apiBaseUrl}/lists/?include=cards.tags`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            const lists = await response.json();

            expect(lists).to.have.lengthOf(1);
            expect(lists[0].cards).to.have.lengthOf(1);
            expect(lists[0].cards[0].tags).to.have.lengthOf(1);
            expect(lists[0].cards[0].tags[0].name).to.equal("Urgent");
        });
    });

    // ---------- GET /lists/:id ----------
    describe("[GET] /lists/:id", () => {
        it("should return one list", async () => {
            const list = await List.create({ title: "Hello World", position: 1 });

            // Toujours utiliser list.id : après truncate les ids auto-incrémentés changent
            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(200);
            expect(await response.json()).to.deep.equal(json(list));
        });

        it("should return 404 when list does not exist", async () => {
            // Id inexistant → HttpError "list Not Found" dans BaseController.getById
            const response = await fetch(`${apiBaseUrl}/lists/99999`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("list Not Found");
        });

        it("should return 400 when id is invalid", async () => {
            // validateId refuse les ids non numériques / ≤ 0
            const response = await fetch(`${apiBaseUrl}/lists/abc`, {
                headers: authHeaders(),
            });

            expect(response.status).to.equal(400);
            const body = await response.json();
            expect(body.message).to.equal("Id Invalid");
        });
    });

    // ---------- POST /lists (création — réservé admin) ----------
    describe("[POST] /lists", () => {
        it("should create one list", async () => {
            const body = {
                title: "Liste de test",
                position: 123,
            };

            const response = await fetch(`${apiBaseUrl}/lists`, {
                method: "POST",
                headers: authHeaders(userToken, true), // admin + JSON
                // fetch n'accepte pas un objet JS brut : il faut stringify
                body: JSON.stringify(body),
            });

            // 201 Created = ressource créée avec succès
            expect(response.status).to.equal(201);

            const createdList = await response.json();
            expect(createdList.title).to.equal("Liste de test");
            expect(createdList.position).to.equal(123);
        });

        it("should return 400 when title is missing", async () => {
            // Joi : title est required dans validateListCreate
            const response = await fetch(`${apiBaseUrl}/lists`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ position: 1 }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when title is too short", async () => {
            // Joi : title.min(3)
            const response = await fetch(`${apiBaseUrl}/lists`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ title: "ab", position: 1 }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when position is missing", async () => {
            // Joi : position est required
            const response = await fetch(`${apiBaseUrl}/lists`, {
                method: "POST",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ title: "Sans position" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 403 when user is not admin", async () => {
            // isAllowed('admin') → un membre simple n'a pas le droit de créer
            const response = await fetch(`${apiBaseUrl}/lists`, {
                method: "POST",
                headers: authHeaders(memberToken, true),
                body: JSON.stringify({ title: "Interdit", position: 1 }),
            });

            expect(response.status).to.equal(403);
            const body = await response.json();
            expect(body.message).to.equal("Forbidden");
        });
    });

    // ---------- PATCH /lists/:id (modification — réservé admin) ----------
    describe("[PATCH] /lists/:id", () => {
        it("should update list title", async () => {
            const list = await List.create({ title: "Ancien titre", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ title: "Nouveau titre" }),
            });

            expect(response.status).to.equal(200);
            const updatedList = await response.json();
            expect(updatedList.title).to.equal("Nouveau titre");
            expect(updatedList.id).to.equal(list.id);
            // La position ne doit pas avoir changé
            expect(updatedList.position).to.equal(1);
        });

        it("should update list position", async () => {
            const list = await List.create({ title: "Liste position", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ position: 42 }),
            });

            expect(response.status).to.equal(200);
            const updatedList = await response.json();
            expect(updatedList.position).to.equal(42);
            expect(updatedList.title).to.equal("Liste position");
        });

        it("should return 404 when list does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/lists/99999`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ title: "Inexistant" }),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            // Message issu de BaseController.updateById
            expect(body.message).to.equal("Aucun list modifié");
        });

        it("should return 400 when body has neither title nor position", async () => {
            // Joi .or("title", "position") : au moins un des deux champs requis
            const list = await List.create({ title: "Liste patch", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({}),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 400 when title is too short", async () => {
            const list = await List.create({ title: "Liste patch titre", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ title: "ab" }),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 403 when user is not admin", async () => {
            const list = await List.create({ title: "Liste protegee", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "PATCH",
                headers: authHeaders(memberToken, true),
                body: JSON.stringify({ title: "Interdit" }),
            });

            expect(response.status).to.equal(403);
            const body = await response.json();
            expect(body.message).to.equal("Forbidden");
        });
    });

    // ---------- PATCH /lists/:id/position (drag & drop — tout user authentifié) ----------
    describe("[PATCH] /lists/:id/position", () => {
        it("should update list position only", async () => {
            // Route dédiée au déplacement (isAllowed() sans rôle admin)
            const list = await List.create({ title: "Drag drop", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}/position`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ position: 5 }),
            });

            expect(response.status).to.equal(200);
            const updatedList = await response.json();
            expect(updatedList.position).to.equal(5);
            expect(updatedList.title).to.equal("Drag drop");
        });

        it("should allow a non-admin member to update position", async () => {
            // Différence clé avec PATCH /lists/:id : ici un membre peut modifier la position
            const list = await List.create({ title: "Member move", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}/position`, {
                method: "PATCH",
                headers: authHeaders(memberToken, true),
                body: JSON.stringify({ position: 3 }),
            });

            expect(response.status).to.equal(200);
            const updatedList = await response.json();
            expect(updatedList.position).to.equal(3);
        });

        it("should return 400 when position is missing", async () => {
            // validateListUpdatePosition : position required
            const list = await List.create({ title: "Sans position", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}/position`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({}),
            });

            expect(response.status).to.equal(400);
        });

        it("should return 404 when list does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/lists/99999/position`, {
                method: "PATCH",
                headers: authHeaders(userToken, true),
                body: JSON.stringify({ position: 2 }),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("Aucun list modifié");
        });
    });

    // ---------- DELETE /lists/:id (suppression — réservé admin) ----------
    describe("[DELETE] /lists/:id", () => {
        it("should delete one list", async () => {
            const list = await List.create({ title: "A supprimer", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            // 204 No Content : succès sans body
            expect(response.status).to.equal(204);

            // Double vérif côté BDD : la ligne a bien disparu
            const deleted = await List.findByPk(list.id);
            expect(deleted).to.be.null;
        });

        it("should return 404 when list does not exist", async () => {
            const response = await fetch(`${apiBaseUrl}/lists/99999`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            expect(response.status).to.equal(404);
            const body = await response.json();
            expect(body.message).to.equal("list Not Found");
        });

        it("should return 400 when id is invalid", async () => {
            // id = 0 est refusé par validateId
            const response = await fetch(`${apiBaseUrl}/lists/0`, {
                method: "DELETE",
                headers: authHeaders(),
            });

            expect(response.status).to.equal(400);
            const body = await response.json();
            expect(body.message).to.equal("Id Invalid");
        });

        it("should return 403 when user is not admin", async () => {
            const list = await List.create({ title: "Protegee", position: 1 });

            const response = await fetch(`${apiBaseUrl}/lists/${list.id}`, {
                method: "DELETE",
                headers: authHeaders(memberToken),
            });

            expect(response.status).to.equal(403);
            const body = await response.json();
            expect(body.message).to.equal("Forbidden");
        });
    });
});
