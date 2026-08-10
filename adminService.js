import api from './api';

export const getAllFarmers = async () => {
  const response = await api.get('/admin/farmers');
  return response.data;
};

export const deleteFarmer = async (id) => {
  const response = await api.delete(`/admin/farmers/${id}`);
  return response.data;
};
