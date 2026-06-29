import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('codeclan_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// User Endpoints
export const getUsers = () => api.get('/users');
export const getLeaderboard = () => api.get('/leaderboard');
export const getUserByUsername = (username) => api.get(`/users/${username}`);
export const addUser = (username) => api.post('/users', { username });
export const refreshUser = (username) => api.post(`/users/refresh/${username}`);
export const removeUser = (username) => api.delete(`/users/${username}`);
export const getUserHistory = (username) => api.get(`/users/${username}/history`);
export const getUserCalendar = (username) => api.get(`/users/${username}/calendar`);

// Room Endpoints
export const createRoom = (name) => api.post('/rooms', { name });
export const joinRoom = (inviteCode, username) => api.post(`/rooms/${inviteCode}/join?username=${username}`);
export const getRoom = (inviteCode) => api.get(`/rooms/${inviteCode}`);
export const getRoomMembers = (inviteCode) => api.get(`/rooms/${inviteCode}/members`);
export const getRoomActivity = (inviteCode) => api.get(`/rooms/${inviteCode}/activity`);
export const removeRoomMember = (inviteCode, username) => api.delete(`/rooms/${inviteCode}/members/${username}`);
export const getRoomHistory = (inviteCode) => api.get(`/rooms/${inviteCode}/history`);

// Auth Endpoints
export const loginUser = (email, password) => api.post('/auth/login', { email, password });
export const registerUser = (username, email, password, leetcodeUsername) =>
  api.post('/auth/register', { username, email, password, leetcodeUsername });

export default api;
