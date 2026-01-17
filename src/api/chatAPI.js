// src/api/chatAPI.js
import axiosClient from "./axiosClient";

/**
 * 🔹 Project chat message list
 * backend: /api/chat/projects/<id>/messages/
 */
export const getProjectMessages = (projectId) => {
  return axiosClient.get(`chat/projects/${projectId}/messages/`);
};

/**
 * 🔹 Send message to project chat
 */
export const sendProjectMessage = (projectId, message) => {
  return axiosClient.post(`chat/projects/${projectId}/messages/`, {
    content: message, // 🔴 backend expects "content"
  });
};
