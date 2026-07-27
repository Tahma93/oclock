<script>
  import { onMount } from "svelte";
  import { X, Plus } from "@lucide/svelte";
  import List from "./lib/components/List.svelte";
  import Tag from "./lib/components/Tag.svelte";
  import { dndzone } from "svelte-dnd-action";
  import Navbar from "./lib/components/Navbar.svelte";
  import { openModal } from "./lib/utils/modal";
  import Markdown from "svelte-exmarkdown";
  import {
    createList,
    getLists,
    updateList,
  } from "./lib/services/list.service";
  import { getCards } from "./lib/services/card.service";
  import { getTags, deleteTag, createTag } from "./lib/services/tag.service";
  import { form } from "./lib/store/form.svelte";
  import ModalForm from "./lib/components/modals/ModalForm.svelte";
  import { authStore, getAuth, isAuthenticated } from "./lib/store/auth.svelte";

  let lists = $state([]);

  onMount(() => {
    getLists().then((fetchedLists) => {
      const promises = fetchedLists.map((list) =>
        getCards(list.id).then((cards) => {
          list.cards = cards.sort((a, b) => a.position - b.position); // Trier les cartes par la propriété position
          return list;
        }),
      );

      Promise.all(promises).then((completedLists) => {
        // Trier les listes par la propriété position
        lists = completedLists.sort((a, b) => a.position - b.position);
      });
    });
  });

  $effect(() => {
    getAuth();
  });

  const handleConsider = (e) => {
    lists = e.detail.items;
  };

  const handleDrop = (e) => {
    lists = e.detail.items;
    lists.forEach((list) => {
      list.position = lists.indexOf(list) + 1; // Update the position based on the new order

      updateList(list);
    });
  };

  const addList = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const text = formData.get("text");

    try {
      const list = await createList({
        title: text,
        position: lists.length + 1,
      });

      lists.push({ ...list, cards: [] });

      e.target.reset();

      const modal = document.getElementById(`add-list`);
      modal.close(); // Close the modal after adding the list
    } catch (e) {
      form.error = "Une erreur s'est produite lors de la création de la liste.";
    }
  };

  const removeTag = async (e) => {
    e.preventDefault();

    try {
      // Suppression logique du tag (par exemple, le marquer comme inactif)
      // Ici, nous supposons que la fonction deleteTag effectue cette opération
      await deleteTag(selectedTag.id);

      // Mettre à jour l'affichage des tags si nécessaire
      allTags = allTags.filter((t) => t.id !== selectedTag.id);

      for (let list of lists) {
        for (let card of list.cards) {
          card.tags = card.tags.filter((t) => t.id !== selectedTag.id);
        }
      }

      e.target.reset();

      const modal = document.getElementById(`remove-tag`);
      modal.close(); // Close the modal after adding the list
    } catch (e) {
      form.error = "Une erreur s'est produite lors de la suppression du tag.";
    }
  };

  const newTag = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const tagName = formData.get("tagName");

    try {
      e.target.reset();

      const newTag = await createTag(tagName, colorNewTag);
      //  Ajouter le nouveau tag à la liste des tags
      allTags = [...allTags, newTag];

      const modal = document.getElementById(`new-tag`);
      modal.close(); // Close the modal after adding the list
      colorNewTag = "#ff3e00";
    } catch (e) {
      form.error = "Une erreur s'est produite lors de la création du tag.";
    }
  };

  // Chargement initial de tous les tags disponibles
  let colorNewTag = $state("#ff3e00"); // Couleur par défaut (Svelte orange)
  let allTags = $state([]);
  let selectedTag = $state(null);
  (async () => {
    allTags = await getTags();
  })();
</script>

<Navbar />

{#if isAuthenticated()}
  <section class="container mx-auto pr-8">
    <div class="flex justify-between mt-4">
      {#if authStore.user.role.name === "admin"}
        <button
          onclick={() => openModal(`add-list`)}
          class="bg-blue-500 text-white px-4 py-2 rounded">Add List</button
        >
        <ModalForm title="Ajouter une liste" modalId={`add-list`} msg="">
          <div class="flex flex-col gap-2">
            <form onsubmit={addList}>
              <input
                type="text"
                name="text"
                class="input mb-4"
                placeholder="Nom de la liste"
                required
              />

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

        <div class="flex flex-wrap gap-2 mt-2">
          {#each allTags as tag}
            <div
              class="bg-dark shadow-md rounded-lg m-1 p-1 flex justify-between items-center relative"
              style="background-color: {tag.color};"
            >
              <div class="markdown-body">
                {tag.name}
              </div>
              <button
                onclick={() => {
                  selectedTag = tag;
                  openModal(`remove-tag`);
                }}
              >
                <X />
              </button>
            </div>
          {/each}
          <button
            onclick={async () => {
              openModal(`new-tag`);
            }}
          >
            <Plus />
          </button>
        </div>
        <ModalForm
          title="Supprimer le tag {selectedTag?.name}"
          modalId={`remove-tag`}
          msg=""
        >
          <div class="flex flex-col gap-2">
            <form onsubmit={removeTag}>
              <div class="flex justify-center">
                <button class="bg-blue-500 text-white px-2 py-1 rounded"
                  >Confirmer</button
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
        <ModalForm title="Ajouter un nouveau tag" modalId={`new-tag`} msg="">
          <div class="flex flex-col gap-2">
            <form onsubmit={newTag}>
              <input
                type="text"
                name="tagName"
                class="input mb-4"
                placeholder="Nom du tag"
                required
              />

              <div class="field">
                <label for="color-picker">Couleur du tag :</label>
                <div class="input-group">
                  <input
                    type="color"
                    id="color-picker"
                    bind:value={colorNewTag}
                  />
                  <input
                    type="text"
                    bind:value={colorNewTag}
                    class="hex-input"
                  />
                </div>
              </div>

              <div class="flex justify-center">
                <button class="bg-blue-500 text-white px-2 py-1 rounded"
                  >Confirmer</button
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
      {/if}
    </div>
    <div
      use:dndzone={{ items: lists, type: "list" }}
      onconsider={handleConsider}
      onfinalize={handleDrop}
      class="flex gap-4 mt-4"
    >
      {#if lists.length}
        {#each lists as list (list.id)}
          <List bind:lists {list} />
        {/each}
      {:else}
        <div
          class="w-full h-64 flex items-center justify-center bg-gray-200 rounded-lg"
        >
          <p class="text-gray-500">No lists available</p>
        </div>
      {/if}
    </div>
  </section>
{:else}
  <section class="container mx-auto pr-8">
    <div class="flex justify-center mt-4">
      <h1 class="text-2xl font-bold">
        Veuillez vous connecter pour voir les listes
      </h1>
    </div>
  </section>
{/if}
