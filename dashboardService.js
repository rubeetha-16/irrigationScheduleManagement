import api from './api';

export const getDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export const getUpcomingIrrigations = async () => {
  const response = await api.get('/dashboard/upcoming');
  return response.data;
};

export const getAgronomicRecommendations = async () => {
  const response = await api.get('/dashboard/recommendations');
  return response.data;
};
