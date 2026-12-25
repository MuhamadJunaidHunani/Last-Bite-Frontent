import { authClient } from '../Services/Axios';

export const getShop = async (id) => (await authClient.get(`/shops/${id}`)).data;
export const getFavorites = async () => (await authClient.get('/favorites')).data;
export const toggleFavorite = async (id) => (await authClient.post(`/shops/${id}/favorite`)).data;
