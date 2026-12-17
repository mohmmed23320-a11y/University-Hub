import api from "./api";

export const getStudyOverview = async () => (await api.get("/study/overview")).data;
export const getStudySessions = async (params = {}) => (await api.get("/study/sessions", { params })).data;
export const createStudySession = async (data) => (await api.post("/study/sessions", data)).data;
export const updateStudySession = async (id, data) => (await api.put(`/study/sessions/${id}`, data)).data;
export const updateStudySessionStatus = async (id, status) => (await api.patch(`/study/sessions/${id}/status`, { status })).data;
export const deleteStudySession = async (id) => (await api.delete(`/study/sessions/${id}`)).data;
export const getStudyExams = async () => (await api.get("/study/exams")).data;
export const createStudyExam = async (data) => (await api.post("/study/exams", data)).data;
export const updateStudyExam = async (id, data) => (await api.put(`/study/exams/${id}`, data)).data;
export const deleteStudyExam = async (id) => (await api.delete(`/study/exams/${id}`)).data;
export const getStudyFocusSessions = async () => (await api.get("/study/focus")).data;
export const createStudyFocusSession = async (data) => (await api.post("/study/focus", data)).data;
export const getStudyGoals = async () => (await api.get("/study/goals")).data;
export const updateStudyGoals = async (data) => (await api.put("/study/goals", data)).data;
export const getStudyStatistics = async () => (await api.get("/study/statistics")).data;
