import axiosClient from './axiosClient';

export const fetchNotifications = () => {
  return axiosClient.get('/notifications/');
};

export const fetchUnreadCount = () => {
  return axiosClient.get('/notifications/unread_count/');
};

export const markAsRead = (id) => {
  return axiosClient.post(`/notifications/${id}/mark_read/`);
};

export const markAllAsRead = () => {
  return axiosClient.post('/notifications/mark_all_read/');
};
