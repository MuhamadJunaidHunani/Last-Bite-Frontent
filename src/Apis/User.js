import { authClient, publicClient } from '../Services/Axios';

export const signupUser = async (payload) => (await publicClient.post('/signup', payload)).data;
export const loginUser = async (payload) => (await publicClient.post('/login', payload)).data;
export const getUserDetail = async () => (await authClient.get('/get-me')).data;
export const updateProfile = async (payload) => (await authClient.patch('/me', payload)).data;
export const changePassword = async (payload) => (await authClient.patch('/me/password', payload)).data;
export const getStats = async () => (await authClient.get('/me/stats')).data;
