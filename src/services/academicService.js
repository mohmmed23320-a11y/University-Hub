import api from "./api";

export const getAcademicOverview = async () => (await api.get("/academic/overview")).data;
export const getAcademicRecords = async () => (await api.get("/academic/records")).data;
export const createAcademicRecord = async (data) => (await api.post("/academic/records", data)).data;
export const updateAcademicRecord = async (id, data) => (await api.put(`/academic/records/${id}`, data)).data;
export const deleteAcademicRecord = async (id) => (await api.delete(`/academic/records/${id}`)).data;
export const getAcademicHistory = async () => (await api.get("/academic/history")).data;
export const getAcademicStatistics = async () => (await api.get("/academic/statistics")).data;
export const getAcademicSettings = async () => (await api.get("/academic/settings")).data;
export const updateAcademicSettings = async (data) => (await api.put("/academic/settings", data)).data;
export const getAcademicSubjects = async (academicLevel, semester) => (await api.get("/academic/subjects", { params: { academicLevel, semester } })).data;
