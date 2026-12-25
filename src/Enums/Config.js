const fallback = import.meta.env.PROD ? 'https://last-bite-backend.vercel.app/api/v1' : 'http://localhost:1111/api/v1';

const BASE_URL = import.meta.env.VITE_API_URL || fallback;

export default BASE_URL;
