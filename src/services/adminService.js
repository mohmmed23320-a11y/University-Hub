
import api from "./api";

export const getAdminDashboard = async () => {
  const response = await api.get("/admin/dashboard");
  return response.data;
};

export const getAllStudents = async () => {
  const response = await api.get("/admin/students");
  return response.data;
};

export const getStudentById = async (id) => {
  const response = await api.get(`/admin/students/${id}`);
  return response.data;
};

export const updateStudent = async (id, studentData) => {
  const response = await api.put(`/admin/students/${id}`, studentData);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/admin/students/${id}`);
  return response.data;
};

export const getDepartmentAdmins = async () => {
  const response = await api.get("/admin/department-admins");
  return response.data;
};

export const createDepartmentAdmin = async (adminData) => {
  const response = await api.post("/admin/department-admins", adminData);
  return response.data;
};

export const updateDepartmentAdmin = async (id, adminData) => {
  const response = await api.put(`/admin/department-admins/${id}`, adminData);
  return response.data;
};

export const deleteDepartmentAdmin = async (id) => {
  const response = await api.delete(`/admin/department-admins/${id}`);
  return response.data;
};
