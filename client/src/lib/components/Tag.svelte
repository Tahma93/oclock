<script>
  import { X } from "@lucide/svelte";
  import { deleteCardTag } from "../services/card.service";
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

  let { card, tag } = $props();

  const handleDeleteTag = async () => {
    try {

      await deleteCardTag(card.id, tag.id);
      card.tags = card.tags.filter((t) => t.id !== tag.id);

    } catch (e) {
      form.error = "Une erreur s'est produite lors de la suppression du tag.";
    }
  };


</script>

<div
  class="bg-dark shadow-md rounded-lg m-1 p-1 flex justify-between items-center relative"
  style="background-color: {tag.color};"
>
  <div class="markdown-body">
    {tag.name}
  </div>
  <button onclick={() => handleDeleteTag()}>
    <X />
  </button>
  
</div>
