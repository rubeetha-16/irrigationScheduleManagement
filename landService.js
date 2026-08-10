import api from './api';

export const getLands = async () => {
  const response = await api.get('/lands');
  return response.data;
};

export const getLandById = async (id) => {
  const response = await api.get(`/lands/${id}`);
  return response.data;
};

export const createLand = async (landData) => {
  const response = await api.post('/lands', landData);
  return response.data;
};

export const updateLand = async (id, landData) => {
  const response = await api.put(`/lands/${id}`, landData);
  return response.data;
};

export const deleteLand = async (id) => {
  const response = await api.delete(`/lands/${id}`);
  return response.data;
};
