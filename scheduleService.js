import api from './api';

export const getSchedules = async (params = {}) => {
  const response = await api.get('/schedules', { params });
  return response.data;
};

export const createManualSchedule = async (scheduleData) => {
  const response = await api.post('/schedules', scheduleData);
  return response.data;
};

export const generateAutoSchedules = async (autoData) => {
  const response = await api.post('/schedules/generate-auto', autoData);
  return response.data;
};

export const updateScheduleStatus = async (id, statusData) => {
  const response = await api.patch(`/schedules/${id}/status`, statusData);
  return response.data;
};

export const deleteSchedule = async (id) => {
  const response = await api.delete(`/schedules/${id}`);
  return response.data;
};
