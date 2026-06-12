import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Attach Authorization Bearer token if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const authAPI = {
  login: (credentials) => API.post('/auth/login', credentials),
  register: (user) => API.post('/auth/register', user),
};

export const propertiesAPI = {
  getAll: () => API.get('/properties/all'),
  search: (location, budget) => {
    let params = [];
    if (location) params.push(`location=${encodeURIComponent(location)}`);
    if (budget) params.push(`budget=${budget}`);
    const query = params.length > 0 ? `?${params.join('&')}` : '';
    return API.get(`/properties/search${query}`);
  },
  getById: (id) => API.get(`/properties/${id}`),
  create: (property) => API.post('/properties', property),
  update: (id, property) => API.put(`/properties/${id}`, property),
  delete: (id) => API.delete(`/properties/${id}`),
  getOwnerListings: () => API.get('/properties/owner'),
  updateAvailability: (id, status) => API.patch(`/properties/${id}/availability?status=${status}`),
};

export const roommatesAPI = {
  getAll: () => API.get('/roommates/all'),
  search: (location, budget, gender) => {
    let params = [];
    if (location) params.push(`location=${encodeURIComponent(location)}`);
    if (budget) params.push(`budget=${budget}`);
    if (gender) params.push(`gender=${gender}`);
    const query = params.length > 0 ? `?${params.join('&')}` : '';
    return API.get(`/roommates/search${query}`);
  },
  create: (request) => API.post('/roommates', request),
  delete: (id) => API.delete(`/roommates/${id}`),
};

export const communityAPI = {
  getPosts: (group) => {
    const query = group ? `?group=${encodeURIComponent(group)}` : '';
    return API.get(`/community/posts${query}`);
  },
  createPost: (post) => API.post('/community', post),
  toggleLike: (postId) => API.post(`/community/posts/${postId}/like`),
  addComment: (postId, comment) => API.post(`/community/posts/${postId}/comment`, comment),
  getComments: (postId) => API.get(`/community/posts/${postId}/comments`),
  deletePost: (postId) => API.delete(`/community/${postId}`),
};

export const wishlistAPI = {
  get: () => API.get('/wishlist'),
  add: (propertyId) => API.post(`/wishlist/${propertyId}`),
  remove: (propertyId) => API.delete(`/wishlist/${propertyId}`),
  checkStatus: (propertyId) => API.get(`/wishlist/${propertyId}/status`),
};

export const reviewsAPI = {
  getByProperty: (propertyId) => API.get(`/reviews/${propertyId}`),
  submit: (propertyId, review) => API.post(`/reviews/${propertyId}`, review),
};

export const chatAPI = {
  getContacts: () => API.get('/chat/contacts'),
  getHistory: (partnerId) => API.get(`/chat/history/${partnerId}`),
  sendMessage: (message) => API.post('/chat', message),
};

export const aiAPI = {
  ask: (message) => API.post('/ai/chat', { message }),
};

export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: () => API.get('/admin/users'),
  verifyOwner: (ownerId) => API.patch(`/admin/verify-owner/${ownerId}`),
  deleteListing: (propertyId) => API.delete(`/admin/properties/${propertyId}`),
};

export default API;
