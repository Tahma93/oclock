import api from '../api.js';


export const getTags = async () => {

  return await api(`/tags`, 'GET')

};

export const getTagId = async (tagId) => {

  return await api(`/tags/${tagId}`, 'GET')

};

export const deleteTag = async (tagId) => {

  return await api(`/tags/${tagId}`, 'DELETE');

};

export const createTag = async (tagName, tagColor) => {

  return await api(`/tags`, 'POST', {
    name: tagName,
    color: tagColor
  });

};