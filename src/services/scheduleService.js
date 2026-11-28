
import api from "./api";

// Get All Schedules
export const getAllSchedules = async () => {
  const response = await api.get("/schedules");
  return response.data;
};

// Create Schedule (Admin)
export const createSchedule = async (scheduleData) => {
  const response = await api.post("/schedules", scheduleData);
  return response.data;
};

// Update Schedule (Admin)
export const updateSchedule = async (id, scheduleData) => {
  const response = await api.put(`/schedules/${id}`, scheduleData);
  return response.data;
};

// Delete Schedule (Admin)
export const deleteSchedule = async (id) => {
  const response = await api.delete(`/schedules/${id}`);
  return response.data;
};

// Get Current Student Schedule
export const getMySchedule = async () => {
  const response = await api.get("/students/my-schedule");
  return response.data;
};
