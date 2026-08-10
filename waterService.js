import api from './api';

export const getWaterUsage = async (params = {}) => {
  const response = await api.get('/water-usage', { params });
  return response.data;
};

export const getWaterAnalytics = async () => {
  const response = await api.get('/water-usage/analytics');
  return response.data;
};
