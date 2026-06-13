//This file centralizes all API calls for both the chatbot and the admin panel.

import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:5000",
  withCredentials: true,
});

// ADMIN
// Authentication for admin
export const login = (credentials) => api.post("/login", credentials);
export const logout = () => api.post("/logout");
export const checkAuth = () => api.get("/check-auth");

// Hero counters
export const getHeroCounters = (hero) => api.get(`/admin/hero_counters/${hero}`);
export const addHeroCounter = (data) => api.post("/admin/hero_counters", data);
export const updateHeroCounter = (id, data) => api.put(`/admin/hero_counters/${id}`, data);
export const deleteHeroCounter = (id) => api.delete(`/admin/hero_counters/${id}`);

// Item counters
export const getItemCounters = (hero) => api.get(`/admin/item_counters/${hero}`);
export const addItemCounter = (data) => api.post("/admin/item_counters", data);
export const updateItemCounter = (id, data) => api.put(`/admin/item_counters/${id}`, data);
export const deleteItemCounter = (id) => api.delete(`/admin/item_counters/${id}`);

// Hero tips
export const getTips = (hero) => api.get(`/admin/tips/${hero}`);
export const addTip = (data) => api.post("/admin/tips", data);
export const updateTip = (id, data) => api.put(`/admin/tips/${id}`, data);
export const deleteTip = (id) => api.delete(`/admin/tips/${id}`);

// Fallback counters
export const getFallbackCountersAdmin = (hero) => api.get(`/admin/fallback_counters/${hero}`);
export const addFallbackCounter = (data) => api.post("/admin/fallback_counters", data);
export const updateFallbackCounter = (id, data) => api.put(`/admin/fallback_counters/${id}`, data);
export const deleteFallbackCounter = (id) => api.delete(`/admin/fallback_counters/${id}`);


// Meta Heroes 
export const getMetaHeroes = () => api.get("/admin/meta_heroes");
export const addMetaHero = (data) => api.post("/admin/meta_heroes", data);
export const updateMetaHero = (id, data) => api.put(`/admin/meta_heroes/${id}`, data);
export const deleteMetaHero = (id) => api.delete(`/admin/meta_heroes/${id}`);



// CHATBOT
export const getMostSearched = () => api.get("/most_searched");
export const getChatData = (endpoint, hero) => api.get(`/${endpoint}?hero=${hero}`);
