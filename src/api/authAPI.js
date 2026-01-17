import axios from './axiosInstance';

const authAPI = {
  login: (data) =>
    axios.post('/api/login/', data),

  me: () =>
    axios.get('/api/auth/me/'),
};

export default authAPI;
