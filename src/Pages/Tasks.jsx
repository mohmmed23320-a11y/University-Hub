
import { useEffect, useState } from "react";
import { useNotifications } from "../context/NotificationsContext";
import api from "../services/api";

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
  priority: "Medium",
  status: "Pending",
};

const priorityLabels = {
  High: "عالية",
  Medium: "متوسطة",
  Low: "منخفضة",
};

const priorityColors = {
  High: "danger",
  Medium: "warning",
  Low: "success",
};

const statusLabels = {
  Pending: "قيد الانتظار",
  "In Progress": "قيد التنفيذ",
  Completed: "مكتملة",
};

function Tasks() {
  const { addNotification } = useNotifications();

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ==================================
  // Fetch Tasks
  // ==================================

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tasks");

      setTasks(response.data.tasks || []);
    } catch (err) {
      console.error("Fetch Tasks Error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل المهام"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ==================================
  // Handle Form Changes
  // ==================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==================================
  // Open Add Form
  // ==================================

  const handleAdd = () => {
    setEditingTask(null);
    setFormData(emptyForm);
    setShowForm(true);
    setError("");
  };

  // ==================================
  // Create / Update Task
  // ==================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("من فضلك أدخل اسم المهمة");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate || null,
        priority: formData.priority,
        status: formData.status,
      };

      if (editingTask) {
        const response = await api.put(
          `/tasks/${editingTask._id}`,
          taskData
        );

        const updatedTask = response.data.task;

        setTasks((prev) =>
          prev.map((task) =>
            task._id === editingTask._id
              ? updatedTask
              : task
          )
        );

        addNotification({
          title: "تم تعديل المهمة",
          message: `تم تعديل مهمة ${updatedTask.title} بنجاح`,
          type: "success",
          link: "/tasks",
        });
      } else {
        const response = await api.post(
          "/tasks",
          taskData
        );

        const newTask = response.data.task;

        setTasks((prev) => [...prev, newTask]);

        addNotification({
          title: "تمت إضافة مهمة جديدة",
          message: `تمت إضافة مهمة ${newTask.title} بنجاح`,
          type: "assignment",
          link: "/tasks",
        });
      }

      setShowForm(false);
      setEditingTask(null);
      setFormData(emptyForm);
    } catch (err) {
      console.error("Save Task Error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حفظ المهمة"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================================
  // Edit Task
  // ==================================

  const handleEdit = (task) => {
    setEditingTask(task);

    setFormData({
      title: task.title || "",
      description: task.description || "",
      dueDate: task.dueDate
        ? String(task.dueDate).split("T")[0]
        : "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
    });

    setShowForm(true);
    setError("");
  };

  // ==================================
  // Delete Task
  // ==================================

  const handleDelete = async (id) => {
    const taskToDelete = tasks.find(
      (task) => task._id === id
    );

    if (!taskToDelete) return;

    if (!window.confirm("هل أنت متأكد من حذف المهمة؟")) {
      return;
    }

    try {
      setError("");

      await api.delete(`/tasks/${id}`);

      setTasks((prev) =>
        prev.filter((task) => task._id !== id)
      );

      addNotification({
        title: "تم حذف المهمة",
        message: `تم حذف مهمة ${taskToDelete.title}`,
        type: "warning",
        link: "/tasks",
      });
    } catch (err) {
      console.error("Delete Task Error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حذف المهمة"
      );
    }
  };

  // ==================================
  // Toggle Task Status
  // ==================================

  const toggleComplete = async (task) => {
    const newStatus =
      task.status === "Completed"
        ? "Pending"
        : "Completed";

    try {
      setError("");

      const response = await api.put(
        `/tasks/${task._id}`,
        {
          status: newStatus,
        }
      );

      const updatedTask = response.data.task;

      setTasks((prev) =>
        prev.map((item) =>
          item._id === task._id
            ? updatedTask
            : item
        )
      );

      addNotification({
        title:
          newStatus === "Completed"
            ? "تم إكمال المهمة"
            : "تم إعادة فتح المهمة",

        message:
          newStatus === "Completed"
            ? `أحسنت! تم إكمال مهمة ${task.title}`
            : `تم إلغاء إكمال مهمة ${task.title}`,

        type:
          newStatus === "Completed"
            ? "success"
            : "warning",

        link: "/tasks",
      });
    } catch (err) {
      console.error("Toggle Task Error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحديث حالة المهمة"
      );
    }
  };

  // ==================================
  // Task Deadline Reminders
  // ==================================

  useEffect(() => {
    if (loading) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let sentReminders = [];

    try {
      sentReminders = JSON.parse(
        localStorage.getItem("sentTaskReminders") || "[]"
      );

      if (!Array.isArray(sentReminders)) {
        sentReminders = [];
      }
    } catch {
      sentReminders = [];
    }

    tasks.forEach((task) => {
      if (task.status === "Completed" || !task.dueDate) {
        return;
      }

      const dueDate = new Date(
        `${String(task.dueDate).split("T")[0]}T00:00:00`
      );

      if (Number.isNaN(dueDate.getTime())) return;

      const reminderKey = `${task._id}-${String(task.dueDate).split("T")[0]}`;

      if (sentReminders.includes(reminderKey)) return;

      let notification = null;

      if (dueDate.getTime() < today.getTime()) {
        notification = {
          title: "مهمة متأخرة",
          message: `تأخر موعد تسليم مهمة ${task.title}`,
          type: "warning",
          link: "/tasks",
        };
      } else if (dueDate.getTime() === today.getTime()) {
        notification = {
          title: "موعد التسليم اليوم",
          message: `لا تنسَ تسليم مهمة ${task.title} اليوم`,
          type: "warning",
          link: "/tasks",
        };
      } else if (dueDate.getTime() === tomorrow.getTime()) {
        notification = {
          title: "موعد التسليم اقترب",
          message: `باقي يوم واحد على تسليم مهمة ${task.title}`,
          type: "assignment",
          link: "/tasks",
        };
      }

      if (notification) {
        addNotification(notification);
        sentReminders.push(reminderKey);
      }
    });

    localStorage.setItem(
      "sentTaskReminders",
      JSON.stringify(sentReminders)
    );
  }, [tasks, loading, addNotification]);

  // ==================================
  // Search
  // ==================================

  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  // ==================================
  // Loading
  // ==================================

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div
          className="spinner-border text-primary"
          role="status"
        >
          <span className="visually-hidden">
            Loading...
          </span>
        </div>
      </div>
    );
  }

  // ==================================
  // UI
  // ==================================

  return (
    <div className="container-fluid">

      {/* Page Header */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold">المهام والواجبات</h3>

          <p className="text-muted mb-0">
            تابع واجباتك ومواعيد التسليم
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleAdd}
        >
          <i className="bi bi-plus-lg me-2"></i>
          إضافة مهمة
        </button>
      </div>

      {/* Error */}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Statistics */}

      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">
                كل المهام
              </p>

              <h3 className="fw-bold">
                {tasks.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">
                المهام المكتملة
              </p>

              <h3 className="fw-bold text-success">
                {completedTasks}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">
                المهام المتبقية
              </p>

              <h3 className="fw-bold text-primary">
                {pendingTasks}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* Search */}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <input
            type="text"
            className="form-control"
            placeholder="ابحث عن مهمة أو وصف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Add / Edit Form */}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">

            <h5 className="fw-bold mb-3">
              {editingTask
                ? "تعديل المهمة"
                : "إضافة مهمة جديدة"}
            </h5>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">
                    اسم المهمة
                  </label>

                  <input
                    type="text"
                    name="title"
                    className="form-control"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    disabled={saving}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    وصف المهمة
                  </label>

                  <input
                    type="text"
                    name="description"
                    className="form-control"
                    value={formData.description}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    موعد التسليم
                  </label>

                  <input
                    type="date"
                    name="dueDate"
                    className="form-control"
                    value={formData.dueDate}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    الأولوية
                  </label>

                  <select
                    name="priority"
                    className="form-select"
                    value={formData.priority}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="High">عالية</option>
                    <option value="Medium">متوسطة</option>
                    <option value="Low">منخفضة</option>
                  </select>
                </div>

                {editingTask && (
                  <div className="col-md-6">
                    <label className="form-label">
                      حالة المهمة
                    </label>

                    <select
                      name="status"
                      className="form-select"
                      value={formData.status}
                      onChange={handleChange}
                      disabled={saving}
                    >
                      <option value="Pending">
                        قيد الانتظار
                      </option>

                      <option value="In Progress">
                        قيد التنفيذ
                      </option>

                      <option value="Completed">
                        مكتملة
                      </option>
                    </select>
                  </div>
                )}

                <div className="col-12 d-flex gap-2">

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving
                      ? "جاري الحفظ..."
                      : editingTask
                        ? "حفظ التعديلات"
                        : "إضافة المهمة"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-light"
                    disabled={saving}
                    onClick={() => {
                      setShowForm(false);
                      setEditingTask(null);
                      setFormData(emptyForm);
                      setError("");
                    }}
                  >
                    إلغاء
                  </button>

                </div>

              </div>
            </form>

          </div>
        </div>
      )}

      {/* Tasks List */}

      <div className="row g-3">

        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <div
              className="col-md-6 col-xl-4"
              key={task._id}
            >
              <div className="card task-card border-0 shadow-sm h-100">
                <div className="card-body">

                  <div className="d-flex justify-content-between align-items-start mb-3">

                    <span
                      className={`badge text-bg-${priorityColors[task.priority] || "secondary"}`}
                    >
                      أولوية {priorityLabels[task.priority] || "متوسطة"}
                    </span>

                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(task._id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>

                  </div>

                  <h5
                    className={`fw-bold ${
                      task.status === "Completed"
                        ? "text-decoration-line-through text-muted"
                        : ""
                    }`}
                  >
                    {task.title}
                  </h5>

                  {task.description && (
                    <p className="text-muted mb-2">
                      <i className="bi bi-card-text me-2"></i>
                      {task.description}
                    </p>
                  )}

                  <p className="text-muted small">
                    <i className="bi bi-calendar me-2"></i>
                    موعد التسليم:{" "}
                    {task.dueDate
                      ? String(task.dueDate).split("T")[0]
                      : "غير محدد"}
                  </p>

                  <p className="small mb-3">
                    <span className="text-muted">
                      الحالة:
                    </span>{" "}
                    <span
                      className={
                        task.status === "Completed"
                          ? "text-success"
                          : task.status === "In Progress"
                            ? "text-primary"
                            : "text-warning"
                      }
                    >
                      {statusLabels[task.status] || "قيد الانتظار"}
                    </span>
                  </p>

                  <div className="d-flex justify-content-between align-items-center mt-3">

                    <div className="d-flex gap-2">

                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEdit(task)}
                      >
                        تعديل
                      </button>

                      <button
                        className={`btn btn-sm ${
                          task.status === "Completed"
                            ? "btn-outline-secondary"
                            : "btn-outline-success"
                        }`}
                        onClick={() => toggleComplete(task)}
                      >
                        {task.status === "Completed"
                          ? "إلغاء الإكمال"
                          : "إكمال"}
                      </button>

                    </div>

                  </div>

                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12 text-center py-5">
            <i className="bi bi-clipboard-x fs-1 text-muted"></i>

            <h5 className="mt-3">
              {search
                ? "لا توجد نتائج مطابقة للبحث"
                : "لا توجد مهام حتى الآن"}
            </h5>

            {!search && (
              <p className="text-muted">
                ابدأ بإضافة أول مهمة لك
              </p>
            )}
          </div>
        )}

      </div>

    </div>
  );
}

export default Tasks;
