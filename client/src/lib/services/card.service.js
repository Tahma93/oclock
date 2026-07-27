import api from "../api.js";
import { authStore } from "../store/auth.svelte";

export const getCards = async (listId) => {
  // récupérer les Cards d'une List identifiée par listId
  const cards = await api(`/lists/${listId}/cards?include=tags`, "GET");
  return cards;
};

export const createCard = async (card) => {
  const newCard = await api("/cards", "POST", card);
  return newCard;
};

export const updateCard = async (card) => {
  // juste la position
  const dataCard = {
    position: card.position,
    list_id: card.list_id
  };

  // pour role === admin
  if ("admin" === authStore.user.role.name) {
    // ajouter content, color et list_id dans les champs à modifier
    dataCard.content = card.content;
    dataCard.color = card.color;
  }

  // appeler PATCH /cards/:id
  return await api(`/cards/${card.id}`, "PATCH", dataCard);
};

export const deleteCard = async (cardId) => {
  const result = await api(`/cards/${cardId}`, "DELETE");
  // result est vide, sauf en cas d'erreur
  return result;
};

export const deleteCardTag = async (cardId, tagId) => {

  return await api(`/cards/${cardId}/tags/${tagId}`, 'DELETE');
}


export const addTagToCard = async (cardId, tagId) => {

  return await api(`/cards/${cardId}/tags`, 'POST', { id: tagId });

};
