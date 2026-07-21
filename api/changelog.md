# Liste des nouveautés de l'API

* ajout d'une commande `npm run db:reset` pour faire un reset complet de la BDD avec remplissage des tables.
* les tests des nouvelles routes disponibles sont dans `tests/get-avances.http` et `tests/card-tag.http`.

## Requêtes GET avancées

### GET /cards By list.id

Récupérer toutes les cards d'une list. Exempple : 

    GET http://localhost:3000/lists/2/cards


### GET /tags By card.id

Récupérer tous tags d'une card. Exemple :

    GET http://localhost:3000/cards/5/tags

### GET /cards With tags 

Récupérer une card ou toutes les cards avec leurs tags.
Utiliser la variable `include=tags`.
Exemples :

    GET http://localhost:3000/cards?include=tags
    GET http://localhost:3000/cards/3?include=tags

### Get /lists With cards 

Récupérer une list ou toutes les lists avec leurs cards.
Utiliser la variable `include=cards`.
Exemples :

    GET http://localhost:3000/lists?include=cards
    GET http://localhost:3000/lists/2/?include=cards


### Get /lists With cards And tags 

Récupérer une list ou toutes les lists avec leurs cards et leurs tags.
Utiliser la variable `include=cards.tags`.
Exemples :

    GET http://localhost:3000/lists?include=cards.tags
    GET http://localhost:3000/lists/2?include=cards.tags


---


## Requêtes Card <-> Tag

### Ajoute un tag à une card

Exemple :

    POST http://localhost:3000/cards/3/tags

    {
        "id": 2
    }

La resource est les tags de la card 3 : `cards/3/tags`. Le body est l'id du tag à ajouter : `{ "id": 2 }`

### Changer tous les tags d'une card

Exemple :

    PUT http://localhost:3000/cards/3/tags
    content-type: application/json

    {
        "ids": [1, 2, 3]
    }

La resource est les tags de la card 3 : `cards/3/tags`. Le body contient tous les id des tag à remplacer : `{ "ids": [1, 2, 3] }`

### Supprimer un tag d'une card

Exemple :

    DELETE http://localhost:3000/cards/3/tags/1

Supprime le tag 1 de la carte 3
