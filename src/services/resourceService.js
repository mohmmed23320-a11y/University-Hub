
import api from "./api";

// Get All Resources
export const getAllResources = async () => {
  const response = await api.get("/resources");
  return response.data;
};

// Create Resource (Admin)
export const createResource = async (resourceData) => {
  const response = await api.post("/resources", resourceData);
  return response.data;
};

// Update Resource (Admin)
export const updateResource = async (id, resourceData) => {
  const response = await api.put(`/resources/${id}`, resourceData);
  return response.data;
};

// Delete Resource (Admin)
export const deleteResource = async (id) => {
  const response = await api.delete(`/resources/${id}`);
  return response.data;
};
