import api from "../api";

export const mistralPrompt = async (prompt) => {
  return await api("/prompt", "POST", { prompt });
}

export const mistralSpellcheck = async (text) => {
  return await api("/spellcheck", "POST", { text });
}

export const mistralTranslate = async (text, lang) => {
  return await api("/translate", "POST", { text, lang });
}