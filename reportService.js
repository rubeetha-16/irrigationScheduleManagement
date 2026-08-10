import api from './api';

export const getSummaryReport = async (params = {}) => {
  const response = await api.get('/reports/summary', { params });
  return response.data;
};
