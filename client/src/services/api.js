import axios from 'axios';

let apiURL = import.meta.env.VITE_API_URL || 'https://bvc-electrical-backend.onrender.com/api';

// Normalize URL: Ensure it ends with /api to avoid "Resource not found" path mismatches
if (apiURL && !apiURL.endsWith('/api') && !apiURL.endsWith('/api/')) {
  apiURL = apiURL.endsWith('/') ? `${apiURL}api` : `${apiURL}/api`;
}

const API = axios.create({
  baseURL: apiURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth Services
export const authAPI = {
  studentRegister: (data) => API.post('/auth/student/register', data),
  studentLogin: (data) => API.post('/auth/student/login', data),
  adminLogin: (data) => API.post('/auth/admin/login', data),
  principalLogin: (data) => API.post('/auth/principal/login', data),
  getMe: () => API.get('/auth/me'),
  
  // Principal-only Admin Management
  createAdmin: (data) => API.post('/auth/admin/register', data),
  getAdmins: () => API.get('/auth/admins'),
  deleteAdmin: (id) => API.delete(`/auth/admin/${id}`),
};

// Complaint Services
export const complaintAPI = {
  create: (data) => API.post('/complaints', data),
  getAll: (params) => API.get('/complaints', { params }),
  getById: (id) => API.get(`/complaints/${id}`),
  updateStatus: (id, status, remarks) => API.put(`/complaints/${id}/status`, { status, remarks }),
  support: (id) => API.post(`/complaints/${id}/support`),
  revealStudent: (id) => API.get(`/complaints/${id}/reveal`),
  getPublicStats: () => API.get('/complaints/public/stats'),
  getPublicFeed: () => API.get('/complaints/public/feed'),
};

// Reply Services
export const replyAPI = {
  create: (complaintId, reply) => API.post(`/replies/${complaintId}`, { reply }),
  getByComplaint: (complaintId) => API.get(`/replies/${complaintId}`),
};

// Announcement Services
export const announcementAPI = {
  create: (data) => API.post('/announcements', data),
  getAll: () => API.get('/announcements'),
  update: (id, data) => API.put(`/announcements/${id}`, data),
  delete: (id) => API.delete(`/announcements/${id}`),
};

// Dashboard Services
export const dashboardAPI = {
  getStudentData: () => API.get('/dashboard/student'),
  getAdminData: () => API.get('/dashboard/admin'),
  getPrincipalData: () => API.get('/dashboard/principal'),
};

export default API;
