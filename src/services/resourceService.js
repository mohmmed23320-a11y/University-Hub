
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

export const createResource = async (resourceData, onProgress) => {
  const response = await api.post("/resources", resourceData, {
    timeout: 120000,
    onUploadProgress: ({ loaded, total }) => {
      if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(loaded) || loaded < 0) return;

      const percentage = loaded >= total
        ? 100
        : Math.floor((loaded * 100) / total);
      onProgress?.(percentage);
    },
  });
  return response.data;
};

export const updateResource = async (id, resourceData) => {
  const response = await api.put(`/resources/${id}`, resourceData);
  return response.data;
};

export const deleteResource = async (id) => {
  const response = await api.delete(`/resources/${id}`);
  return response.data;
};
