<script>
  import { Trash2, Pen, Bot, Languages, Loader2, Plus } from "@lucide/svelte";
  import {
    deleteCard,
    updateCard,
    addTagToCard,
  } from "../services/card.service";
  import { getTags, getTagId } from "../services/tag.service";
  import Tag from "./Tag.svelte";
  import { dndzone } from "svelte-dnd-action";
  import {
    mistralSpellcheck,
    mistralTranslate,
  } from "../services/mistral.service";
  import Markdown from "svelte-exmarkdown";
  import { form } from "../store/form.svelte";
  import ModalForm from "./modals/ModalForm.svelte";
  import ModalConfirm from "./modals/ModalConfirm.svelte";
  import { openModal } from "../utils/modal";
  import { authStore } from "../store/auth.svelte";

  // Liste des 12 principales langues (par nombre de locuteurs/influence)
  const langues = [
    { code: "en", nom: "English" },
    { code: "zh", nom: "中文 (Chinois)" },
    { code: "hi", nom: "हिन्दी (Hindi)" },
    { code: "es", nom: "Español" },
    { code: "fr", nom: "Français" },
    { code: "ar", nom: "العربية (Arabe)" },
    { code: "bn", nom: "বাংলা (Bengali)" },
    { code: "pt", nom: "Português" },
    { code: "ru", nom: "Русский" },
    { code: "ja", nom: "日本語 (Japonais)" },
    { code: "pa", nom: "ਪੰਜਾਬੀ (Pendjabi)" },
    { code: "de", nom: "Deutsch" },
  ];

  let selectedLang = $state("fr"); // Langue par défaut

  // AWAIT result
  let cardContentProceeding = $state(null);

  let { card, list } = $props();

  let hovered = $state(false);

  const editCard = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const text = formData.get("text");

    try {
      const updatedCard = await updateCard({ id: card.id, content: text });

      card.content = updatedCard.content; // Update the card content in the local state

      e.target.reset();

      const modal = document.getElementById(`edit-card-${card.id}`);
      modal.close(); // Close the modal after adding the card
    } catch (e) {
      form.error =
        "Une erreur s'est produite lors de la mise à jour de la carte.";
    }
  };

  const spellcheck = async () => {
    try {
      // Attention de la réponse dans une Promise
      cardContentProceeding = (async () => {
        const result = await mistralSpellcheck(card.content);
        await updateCard({ id: card.id, content: result });
        card.content = result;
        return result;
      })();
    } catch (e) {
      form.error = "Une erreur est survenue lors de l'envois vers Mistral.";
    }
  };

  const translate = async (e) => {
    e.preventDefault();

    try {
      // Attention de la réponse dans une Promise
      cardContentProceeding = (async () => {
        const result = await mistralTranslate(card.content, selectedLang);
        await updateCard({ id: card.id, content: result });
        card.content = result;
        return result;
      })();

      e.target.reset();

      const modal = document.getElementById(`translate-${card.id}`);
      modal.close(); // Close the modal after adding the card
    } catch (e) {
      form.error =
        "Une erreur s'est produite lors de la traduction de la carte.";
    }
  };

  const handleDeleteCard = () => {
    try {
      deleteCard(card.id); // Call the deleteCard function to remove it from the server
      list.cards = list.cards.filter((c) => c.id !== card.id); // Remove the deleted card from the local state
    } catch (e) {
      form.error =
        "Une erreur s'est produite lors de la suppression de la carte.";
    }
  };

  const handleAddTag = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const tagId = formData.get("tagId");

    try {
      const tag = await getTagId(tagId);
      await addTagToCard(card.id, tagId);

      const tagList = [...card.tags, tag];
      card.tags = tagList.sort((a, b) => a.name.localeCompare(b.name));

      e.target.reset();

      const modal = document.getElementById(`add-tag-${card.id}`);
      modal.close(); // Close the modal after adding the card
    } catch (e) {
      form.error = "Une erreur s'est produite lors de l'ajout du tag";
    }
  };

  // Chargement initial de tous les tags disponibles
  let allTags = $state([]);
  let availableTagList = $state([]); 
  (async () => {
    allTags = await getTags();
    availableTagList = allTags;
  })();
</script>

<div
  onmouseover={() => {
    hovered = true;
  }}
  onfocus={() => {
    hovered = true;
  }}
  onblur={() => {
    hovered = false;
  }}
  onmouseout={() => {
    hovered = false;
  }}
  role="list"
  class="bg-white shadow-md rounded-lg p-4 flex justify-between items-center relative"
>
  <div class="h-full w-full">
    <div class="markdown-body">
      <Markdown md={card.content} />

      {#if cardContentProceeding}
        {#await cardContentProceeding}
          Traitement en cours...
          <div class="loading">
            <Loader2 class="spinner" />
          </div>
        {:then data}
          <!-- Do noting -->
        {:catch error}
          <p style="color: red;">Erreur : {error.message}</p>
        {/await}
      {/if}
    </div>

    {#if authStore.user.role.name === "admin"}
      <div
        class={`flex gap-2 pt-5 pb-5 right-2 items-center h-full ${hovered ? "opacity-100" : "opacity-0"}`}
      >
        <button
          onclick={() => spellcheck()}
          class="bg-green-500 text-white h-[50px] px-2 py-1 rounded"
        >
          <Bot />
        </button>

        <button
          onclick={() => openModal(`translate-${card.id}`)}
          class="bg-pink-500 text-white h-[50px] px-2 py-1 rounded"
        >
          <Languages />
        </button>

        <ModalForm
          title="Traduire la carte"
          modalId={`translate-${card.id}`}
          msg=""
        >
          <div class="flex flex-col gap-2">
            <p>{card.content}</p>

            <form onsubmit={translate}>
              <div class="container">
                <label for="lang-select"> Choisir une langue : </label>

                <select id="lang-select" bind:value={selectedLang}>
                  {#each langues as langue}
                    <option value={langue.code}>
                      {langue.nom}
                    </option>
                  {/each}
                </select>

                <p>Langue sélectionné : <strong>{selectedLang}</strong></p>
              </div>

              <div class="flex justify-center">
                <button class="bg-blue-500 text-white px-2 py-1 rounded"
                  >Traduire</button
                >
              </div>
            </form>
            <form method="dialog">
              <div class="flex justify-center">
                <button class="bg-red-500 text-white px-2 py-1 rounded"
                  >Annuler</button
                >
              </div>
            </form>
          </div>
        </ModalForm>

        <button
          onclick={() => openModal(`edit-card-${card.id}`)}
          class="bg-yellow-500 text-white h-[50px] px-2 py-1 rounded"
        >
          <Pen />
        </button>

        <ModalForm
          title="Modifier la carte"
          modalId={`edit-card-${card.id}`}
          msg=""
        >
          <div class="flex flex-col gap-2">
            <form onsubmit={editCard}>
              <textarea class="textarea" name="text">{card.content}</textarea>
              <div class="flex justify-center">
                <button class="bg-blue-500 text-white px-2 py-1 rounded"
                  >Modifier</button
                >
              </div>
            </form>
            <form method="dialog">
              <div class="flex justify-center">
                <button class="bg-red-500 text-white px-2 py-1 rounded"
                  >Annuler</button
                >
              </div>
            </form>
          </div>
        </ModalForm>

        <button
          onclick={() => openModal(`confirm-delete-card-${card.id}`)}
          class="bg-red-500 text-white px-2 py-1 rounded h-[50px]"
        >
          <Trash2 />
        </button>

        <ModalConfirm
          modalId={`confirm-delete-card-${card.id}`}
          msg="Confirmez que vous souhaitez supprimer cette carte"
          handleConfirm={handleDeleteCard}
        />
      </div>
    {/if}

    <div class="flex flex-wrap gap-2 mt-2">
      {#each card.tags as tag}
        <Tag {card} {tag} />
      {/each}
      {#if allTags.length > card.tags.length}
        <button
          onclick={async () => {
            allTags = await getTags();
            availableTagList = allTags.filter(
              (t) => !card.tags.find((ct) => ct.id === t.id),
            );

            openModal(`add-tag-${card.id}`);
          }}
        >
          <Plus />
        </button>
      {/if}
    </div>

    <ModalForm title="Ajouter un tag" modalId={`add-tag-${card.id}`} msg="">
      <div class="flex flex-col gap-2">
        <form onsubmit={handleAddTag}>
          <div class="container">
            <label for="lang-select"> Sélectionner un tag</label>

            <div class="select-wrapper">
              <select id="tag-select" name="tagId" class="p-2 m-2 mb-5">
                {#each availableTagList as tag}
                  <option value={tag.id}>
                    {tag.name}
                  </option>
                {/each}
              </select>
            </div>
          </div>

          <div class="flex justify-center">
            <button class="bg-blue-500 text-white px-2 py-1 rounded"
              >Ajouter</button
            >
          </div>
        </form>
        <form method="dialog">
          <div class="flex justify-center">
            <button class="bg-red-500 text-white px-2 py-1 rounded"
              >Annuler</button
            >
          </div>
        </form>
      </div>
    </ModalForm>
  </div>
</div>

<style>
  /* Add style here */
  .card {
    width: 100%;
  }
</style>
