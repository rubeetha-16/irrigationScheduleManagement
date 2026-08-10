import api from './api';

export const getHistoryLogs = async (params = {}) => {
  const response = await api.get('/history', { params });
  return response.data;
};

export const createHistoryLog = async (logData) => {
  const response = await api.post('/history', logData);
  return response.data;
};

export const getHistoryStats = async () => {
  const response = await api.get('/history/stats');
  return response.data;
};
