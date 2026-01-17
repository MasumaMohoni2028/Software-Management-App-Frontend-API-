import axiosClient from "./axiosClient";

const userAPI = {
  // ✅ ALL USERS (Project create / All Members)
  getAllUsers: () => axiosClient.get("/users/"),

  // ✅ MY TEAMMATES (Team Members page)
  getMyTeammates: () => axiosClient.get("/users/my-teammates/"),
};

export default userAPI;
