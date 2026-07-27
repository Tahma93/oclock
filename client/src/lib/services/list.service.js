import api from "../api.js";
import { authStore } from "../store/auth.svelte";

export const getLists = async () => {
  // envoyer une requête à l'API pour récupérer les listes
  const lists = await api("/lists", "GET");
  return lists;
};

export const createList = async (list) => {
  // envoyer une requête à l'API pour créer une liste
  // on suppose que l'arguement list contient un JSON bien formaté qui représente une liste
  const newList = await api("/lists", "POST", list);
  return newList;
};

export const updateList = async (list) => {
  // envoyer une requête à l'API pour modifier une liste

  // juste la position
  const dataList = {
    position: list.position,
  };

  // pour role === admin
  if ("admin" === authStore.user.role.name) {
    // ajouter le titre dans les champs à modifier
    dataList.title = list.title;
    // appeler PATH /lists/:id
    return await api(`/lists/${list.id}`, "PATCH", dataList);
  }

  // pour role === user
  // appeler PATCH /lists/:id/position
  return await api(`/lists/${list.id}/position`, "PATCH", dataList);
};

export const deleteList = async (listId) => {
  // envoyer une requête à l'API pour supprimer une liste
  const result = await api(`/lists/${listId}`, "DELETE");
  // DELETE n'est pas sencé renvoyer de résultat, sauf en cas d'erreur
  return result;
};
