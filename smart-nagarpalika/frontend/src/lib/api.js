import axios from 'axios';

const base = import.meta.env.VITE_API_URL || '';

export const API_ORIGIN = base;
// Complaint photos are full Cloudinary URLs; anything relative is resolved against the API origin.
export const imageUrl = (p) => (!p ? null : /^https?:\/\//.test(p) ? p : `${base}${p}`);

const api = axios.create({ baseURL: `${base}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err) => err.response?.data?.message || err.message || 'Something went wrong';

export default api;
