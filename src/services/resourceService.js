import api from "./api";

export const getAllResources = async () => {
  const response = await api.get("/resources");
  const data = response.data;
  return {
    ...data,
    resources: Array.isArray(data)
      ? data
      : Array.isArray(data?.resources)
        ? data.resources
        : [],
  };
};

export const createResource = async (resourceData) => {
  const response = await api.post("/resources", resourceData, {
    headers: resourceData instanceof FormData
      ? { "Content-Type": "multipart/form-data" }
      : undefined,
  });
  return response.data;
};

export const updateResource = async (id, resourceData) => {
  const response = await api.put(`/resources/${id}`, resourceData, {
    headers: resourceData instanceof FormData
      ? { "Content-Type": "multipart/form-data" }
      : undefined,
  });
  return response.data;
};

export const deleteResource = async (id) => {
  const response = await api.delete(`/resources/${id}`);
  return response.data;
};
