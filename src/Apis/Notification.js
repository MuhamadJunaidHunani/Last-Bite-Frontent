import { authClient } from '../Services/Axios';

export const getNotifications = async () => (await authClient.get('/notifications')).data;
export const readNotifications = async () => (await authClient.patch('/notifications/read')).data;
