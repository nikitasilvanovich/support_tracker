import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorMessage = error.response?.data?.error || error.message || 'API request failed';
    return Promise.reject(new Error(errorMessage));
  }
);

const apiService = {
  getToken() {
    return localStorage.getItem('admin_auth_token');
  },

  setToken(token) {
    if (token) {
      localStorage.setItem('admin_auth_token', token);
    } else {
      localStorage.removeItem('admin_auth_token');
    }
  },

  async login(username, password) {
    const response = await apiClient.post('/auth/login', { username, password });
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  },

  async register(username, password) {
    const response = await apiClient.post('/auth/register', { username, password });
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  },

  async getCurrentUser() {
    return await apiClient.get('/auth/me');
  },

  logout() {
    this.setToken(null);
  },

  async getTickets(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient.get(`/tickets${queryString ? '?' + queryString : ''}`);
  },

  async getTicket(id) {
    return await apiClient.get(`/tickets/${id}`);
  },

  async createTicket(data) {
    return await apiClient.post('/tickets', data);
  },

  async updateTicket(id, data) {
    return await apiClient.put(`/tickets/${id}`, data);
  },

  async updateTicketTags(ticketId, tagIds) {
    return await apiClient.post(`/tickets/${ticketId}/tags`, { tag_ids: tagIds });
  },

  async addTicketResponse(ticketId, message) {
    return await apiClient.post(`/tickets/${ticketId}/responses`, { message });
  },

  async getStatuses() {
    return await apiClient.get('/statuses');
  },

  async createStatus(data) {
    return await apiClient.post('/statuses', data);
  },

  async updateStatus(id, data) {
    return await apiClient.put(`/statuses/${id}`, data);
  },

  async deleteStatus(id) {
    return await apiClient.delete(`/statuses/${id}`);
  },

  async getTags() {
    return await apiClient.get('/tags');
  },

  async createTag(data) {
    return await apiClient.post('/tags', data);
  },

  async updateTag(id, data) {
    return await apiClient.put(`/tags/${id}`, data);
  },

  async deleteTag(id) {
    return await apiClient.delete(`/tags/${id}`);
  }
};

export default apiService;
