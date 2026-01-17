import axiosClient from "./axiosClient";

const taskAPI = {
  getTasks() {
    return axiosClient.get("/tasks/");
  },

  createTask(data) {
    return axiosClient.post("/tasks/", data);
  },

  updateTask(id, data) {
    return axiosClient.put(`/tasks/${id}/`, data);
  },

  // ✅ ADD THIS (STATUS CHANGE FIX)
  patchTask(id, data) {
    return axiosClient.patch(`/tasks/${id}/`, data);
  },

  deleteTask(id) {
    return axiosClient.delete(`/tasks/${id}/`);
  }
};

export default taskAPI;

