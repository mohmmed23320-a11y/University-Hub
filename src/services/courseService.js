
import api from "./api";

// Get All Courses - نفس مصدر المواد المستخدم في Dashboard
export const getAllCourses = async () => {
  const response = await api.get("/subjects");
  return response.data;
};

// Create Course (Admin)
export const createCourse = async (courseData) => {
  const response = await api.post("/courses", courseData);
  return response.data;
};

// Update Course (Admin)
export const updateCourse = async (id, courseData) => {
  const response = await api.put(`/courses/${id}`, courseData);
  return response.data;
};

// Delete Course (Admin)
export const deleteCourse = async (id) => {
  const response = await api.delete(`/courses/${id}`);
  return response.data;
};
