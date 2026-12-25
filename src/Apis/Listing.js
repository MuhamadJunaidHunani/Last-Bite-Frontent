import { authClient } from '../Services/Axios';

export const getListings = async (params) => (await authClient.get('/listings', { params })).data;
export const getListing = async (id) => (await authClient.get(`/listings/${id}`)).data;
export const getMyListings = async () => (await authClient.get('/listings/mine')).data;
export const createListing = async (payload) => (await authClient.post('/listings', payload)).data;
export const updateListing = async (id, payload) => (await authClient.patch(`/listings/${id}`, payload)).data;
export const closeListing = async (id) => (await authClient.patch(`/listings/${id}/close`)).data;
