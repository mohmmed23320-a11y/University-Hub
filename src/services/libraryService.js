import api from "./api";

export const getLibraryOverview = () => api.get("/library/overview").then((r) => r.data);
export const getLibraryResources = (params = {}, signal) => api.get("/library/resources", { params, signal }).then((r) => r.data);
export const getLibraryResource = (id, signal) => api.get(`/library/resources/${id}`, { signal }).then((r) => r.data);
export const getLibrarySearch = (params, signal) => api.get("/library/search", { params, signal }).then((r) => r.data);
export const getLibraryRecent = () => api.get("/library/recent").then((r) => r.data);
export const getLibraryFavorites = () => api.get("/library/favorites").then((r) => r.data);
export const addLibraryFavorite = (id) => api.post(`/library/favorites/${id}`).then((r) => r.data);
export const removeLibraryFavorite = (id) => api.delete(`/library/favorites/${id}`).then((r) => r.data);
export const getLibraryFolders = () => api.get("/library/folders").then((r) => r.data);
export const createLibraryFolder = (name) => api.post("/library/folders", { name }).then((r) => r.data);
export const updateLibraryFolder = (id, name) => api.put(`/library/folders/${id}`, { name }).then((r) => r.data);
export const deleteLibraryFolder = (id) => api.delete(`/library/folders/${id}`).then((r) => r.data);
export const addResourceToFolder = (folderId, resourceId) => api.post(`/library/folders/${folderId}/resources/${resourceId}`).then((r) => r.data);
export const removeResourceFromFolder = (folderId, resourceId) => api.delete(`/library/folders/${folderId}/resources/${resourceId}`).then((r) => r.data);
export const getReadingProgress = () => api.get("/library/progress").then((r) => r.data);
export const saveReadingProgress = (resourceId, data) => api.put(`/library/progress/${resourceId}`, data).then((r) => r.data);
