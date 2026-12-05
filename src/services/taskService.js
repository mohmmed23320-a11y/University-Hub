import api from "./api";

const unwrap = (response) => response?.data ?? {};

export const getMyTasks = async () => {
  const response = await api.get("/tasks");
  const data = unwrap(response);
  return {
    ...data,
    tasks: Array.isArray(data.tasks)
      ? data.tasks
      : Array.isArray(data)
        ? data
        : [],
  };
};

export const createTask = async (taskData) => {
  const response = await api.post("/tasks", taskData);
  return unwrap(response);
};

export const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return unwrap(response);
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return unwrap(response);
};

// Available to department admins and the super admin for academic tasks.
export const getTaskProgress = async (taskId) => {
  const response = await api.get(`/tasks/${taskId}/progress`);
  const data = unwrap(response);
  return {
    ...data,
    summary: data.summary || {
      totalStudents: 0,
      completed: 0,
      inProgress: 0,
      pending: 0,
      completionPercentage: 0,
    },
    students: Array.isArray(data.students) ? data.students : [],
  };
};
