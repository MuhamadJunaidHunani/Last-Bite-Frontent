// VITE_API_URL wins. Without it, a built site talks to the live API and "npm run dev" to your own machine.
const fallback = import.meta.env.PROD ? 'https://last-bite-backend.vercel.app/api/v1' : 'http://localhost:1111/api/v1';

const BASE_URL = import.meta.env.VITE_API_URL || fallback;

export default BASE_URL;
