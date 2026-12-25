import { authClient } from '../Services/Axios';

export const placeOrder = async (payload) => (await authClient.post('/orders', payload)).data;
export const getOrders = async () => (await authClient.get('/orders')).data;
export const getOrder = async (id) => (await authClient.get(`/orders/${id}`)).data;
export const updateOrderStatus = async (id, payload) => (await authClient.patch(`/orders/${id}/status`, payload)).data;
export const rateOrder = async (id, payload) => (await authClient.post(`/orders/${id}/rating`, payload)).data;
