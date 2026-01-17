// src/api/projectAPI.js
import axiosClient from "./axiosClient";

const projectAPI = {
  getProjects() {
    return axiosClient.get("/projects/");
  },

  getProject(id) {
    return axiosClient.get(`/projects/${id}/`);
  },

  getProjectMembers(projectId) {
    return axiosClient.get(`/projects/${projectId}/members/`);
  },

  createProject(data) {
    return axiosClient.post("/projects/", data);
  },

  updateProject(id, data) {
    return axiosClient.put(`/projects/${id}/`, data);
  },

  deleteProject(id) {
    return axiosClient.delete(`/projects/${id}/`);
  }
};

export default projectAPI;
