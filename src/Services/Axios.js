import axios from 'axios';
import BASE_URL from '../Enums/Config';

export const authClient = axios.create({
  baseURL: BASE_URL,
});

authClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('JWT_TOKEN');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  return config;
});

export const publicClient = axios.create({
  baseURL: BASE_URL,
});
