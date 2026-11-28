
import api from "./api";

// Get All Subjects
export const getAllSubjects = async () => {
  const response = await api.get("/subjects");
  return response.data;
};

// Create Subject (Admin)
export const createSubject = async (subjectData) => {
  const response = await api.post("/subjects", subjectData);
  return response.data;
};

// Update Subject (Admin)
export const updateSubject = async (id, subjectData) => {
  const response = await api.put(`/subjects/${id}`, subjectData);
  return response.data;
};

// Delete Subject (Admin)
export const deleteSubject = async (id) => {
  const response = await api.delete(`/subjects/${id}`);
  return response.data;
};
