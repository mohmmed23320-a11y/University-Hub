
import { useEffect, useState } from "react";
import { useNotifications } from "../context/useNotifications";
import { useAuth } from "../context/AuthContext";
import { dayKey } from "../utils/dashboard";
import StudentTasks from "../components/dashboard/StudentTasks";
import {
  getMyTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskProgress,
} from "../services/taskService";

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
  priority: "Medium",
  department: "",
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

const getTaskStatus = (task) =>
  task?.completionStatus || task?.studentStatus || task?.status || "Pending";

function Tasks() {
  const { user } = useAuth();
  return user?.role === "student" ? <StudentTasks key={user.id || user._id} /> : <ManagementTasks />;
}

function ManagementTasks() {
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  const role = user?.role;

  const isStudent = role === "student";
  const isDepartmentAdmin = role === "department_admin";
  const isSuperAdmin = role === "super_admin";
  const isAdmin = isDepartmentAdmin || isSuperAdmin;

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingTask, setUpdatingTask] = useState(null);
  const [error, setError] = useState("");

  const [progressTask, setProgressTask] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);

  // ==================================
  // Fetch Tasks
  // ==================================

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyTasks();

      setTasks(Array.isArray(response.tasks) ? response.tasks : []);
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
    const timer = setTimeout(fetchTasks, 0);
    return () => clearTimeout(timer);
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

    if (isSuperAdmin && !editingTask && !formData.department.trim()) {
      setError("من فضلك أدخل القسم الخاص بالمهمة");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: editingTask?.dueDate && dayKey(editingTask.dueDate) === formData.dueDate
          ? editingTask.dueDate : formData.dueDate || null,
        priority: formData.priority,
        type: isStudent ? "personal" : "academic",
      };

      if (isSuperAdmin && !editingTask) {
        taskData.department = formData.department.trim();
      }

      if (editingTask) {
        const response = await updateTask(
          editingTask._id,
          taskData
        );

        const updatedTask = response.task;

        setTasks((prev) =>
          prev.map((task) =>
            task._id === editingTask._id
              ? { ...task, ...updatedTask }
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
        const response = await createTask(taskData);
        const newTask = response.task;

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
        ? dayKey(task.dueDate)
        : "",
      priority: task.priority || "Medium",
      department: task.department || "",
    });

    setShowForm(true);
    setError("");
  };

  // ==================================
  // Delete Task
  // ==================================

  const handleDelete = async (task) => {
    if (!window.confirm("هل أنت متأكد من حذف المهمة؟")) {
      return;
    }

    try {
      setError("");

      await deleteTask(task._id);

      setTasks((prev) =>
        prev.filter((item) => item._id !== task._id)
      );

      addNotification({
        title: "تم حذف المهمة",
        message: `تم حذف مهمة ${task.title}`,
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
  // Update Task Completion
  // ==================================

  const toggleComplete = async (task) => {
    const currentStatus =
      task.completionStatus || task.studentStatus || task.status;

    const newStatus =
      currentStatus === "Completed"
        ? "Pending"
        : "Completed";

    try {
      setUpdatingTask(task._id);
      setError("");

      const response = await updateTask(task._id, {
        status: newStatus,
      });

      if (task.type === "academic") {
        setTasks((prev) =>
          prev.map((item) =>
            item._id === task._id
              ? {
                  ...item,
                  status:
                    response.completion?.status ||
                    response.status ||
                    newStatus,
                  completionStatus:
                    response.completion?.status ||
                    response.status ||
                    newStatus,
                  completionId: response.completion?._id,
                  completedAt: response.completion?.completedAt,
                }
              : item
          )
        );
      } else {
        setTasks((prev) =>
          prev.map((item) =>
            item._id === task._id
              ? response.task
              : item
          )
        );
      }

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
    } finally {
      setUpdatingTask(null);
    }
  };

  // ==================================
  // View Student Progress
  // ==================================

  const handleViewProgress = async (task) => {
    try {
      setProgressTask(task);
      setProgressData(null);
      setProgressLoading(true);
      setError("");

      const response = await getTaskProgress(task._id);

      setProgressData({
        ...response,
        summary: response.summary || {
          totalStudents: 0,
          completed: 0,
          inProgress: 0,
          pending: 0,
          completionPercentage: 0,
        },
        students: Array.isArray(response.students)
          ? response.students
          : [],
      });
    } catch (err) {
      console.error("Task Progress Error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل تقرير الإنجاز"
      );

      setProgressTask(null);
    } finally {
      setProgressLoading(false);
    }
  };

  const closeProgress = () => {
    setProgressTask(null);
    setProgressData(null);
  };

  // ==================================
  // Task Deadline Reminders
  // ==================================

  useEffect(() => {
    if (loading || !isStudent) return;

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
      if (getTaskStatus(task) === "Completed" || !task.dueDate) {
        return;
      }

      const dateString = String(task.dueDate).split("T")[0];

      const dueDate = new Date(`${dateString}T00:00:00`);

      if (Number.isNaN(dueDate.getTime())) return;

      const reminderKey = `${task._id}-${dateString}`;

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
  }, [tasks, loading, addNotification, isStudent]);

  // ==================================
  // Search & Statistics
  // ==================================

  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const completedTasks = tasks.filter(
    (task) => getTaskStatus(task) === "Completed"
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  // ==================================
  // Loading
  // ==================================

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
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
          <h3 className="fw-bold">
            {isStudent ? "المهام والواجبات" : "إدارة المهام"}
          </h3>

          <p className="text-muted mb-0">
            {isStudent
              ? "تابع واجباتك ومواعيد التسليم"
              : "إدارة المهام الأكاديمية ومتابعة إنجاز الطلاب"}
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleAdd}>
          <i className="bi bi-plus-lg me-2"></i>
          {isStudent ? "إضافة مهمة شخصية" : "إضافة مهمة أكاديمية"}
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
              <p className="text-muted mb-1">كل المهام</p>
              <h3 className="fw-bold">{tasks.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">المهام المكتملة</p>
              <h3 className="fw-bold text-success">
                {completedTasks}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">المهام المتبقية</p>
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
                : isStudent
                  ? "إضافة مهمة شخصية"
                  : "إضافة مهمة أكاديمية"}
            </h5>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">اسم المهمة</label>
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
                  <label className="form-label">وصف المهمة</label>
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
                  <label className="form-label">موعد التسليم</label>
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
                  <label className="form-label">الأولوية</label>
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

                {isSuperAdmin && !editingTask && (
                  <div className="col-md-6">
                    <label className="form-label">القسم</label>
                    <input
                      type="text"
                      name="department"
                      className="form-control"
                      placeholder="اكتب اسم القسم"
                      value={formData.department}
                      onChange={handleChange}
                      required
                      disabled={saving}
                    />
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
          filteredTasks.map((task) => {
            const isAcademic = task.type === "academic";

            const canEdit =
              isStudent
                ? !isAcademic
                : isAdmin && isAcademic;

            const canDelete =
              isStudent
                ? !isAcademic
                : isAdmin && isAcademic;

            const canComplete =
              isStudent;

            return (
              <div
                className="col-md-6 col-xl-4"
                key={task._id}
              >
                <div className="card task-card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="d-flex flex-wrap gap-2">
                        <span
                          className={`badge text-bg-${priorityColors[task.priority] || "secondary"}`}
                        >
                          أولوية {priorityLabels[task.priority] || "متوسطة"}
                        </span>

                        <span className="badge text-bg-info">
                          {isAcademic ? "مهمة أكاديمية" : "مهمة شخصية"}
                        </span>
                      </div>

                      {canDelete && (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(task)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>

                    <h5
                      className={`fw-bold ${
                        (task.completionStatus || task.studentStatus || task.status) === "Completed"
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

                    {isAcademic && task.department && (
                      <p className="text-muted small">
                        <i className="bi bi-building me-2"></i>
                        القسم: {task.department}
                      </p>
                    )}

                    <p className="text-muted small">
                      <i className="bi bi-calendar me-2"></i>
                      موعد التسليم:{" "}
                      {task.dueDate
                        ? dayKey(task.dueDate)
                        : "غير محدد"}
                    </p>

                    <p className="small mb-3">
                      <span className="text-muted">الحالة:</span>{" "}
                      <span
                        className={
                          (task.completionStatus || task.studentStatus || task.status) === "Completed"
                            ? "text-success"
                            : (task.completionStatus || task.studentStatus || task.status) === "In Progress"
                              ? "text-primary"
                              : "text-warning"
                        }
                      >
                        {statusLabels[task.completionStatus || task.studentStatus || task.status] || "قيد الانتظار"}
                      </span>
                    </p>

                    <div className="d-flex flex-wrap gap-2 mt-3">
                      {canEdit && (
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleEdit(task)}
                        >
                          تعديل
                        </button>
                      )}

                      {canComplete && (
                        <button
                          className={`btn btn-sm ${
                            (task.completionStatus || task.studentStatus || task.status) === "Completed"
                              ? "btn-outline-secondary"
                              : "btn-outline-success"
                          }`}
                          disabled={updatingTask === task._id}
                          onClick={() => toggleComplete(task)}
                        >
                          {updatingTask === task._id
                            ? "جاري التحديث..."
                            : (task.completionStatus || task.studentStatus || task.status) === "Completed"
                              ? "إلغاء الإكمال"
                              : "إكمال"}
                        </button>
                      )}

                      {isAdmin && isAcademic && (
                        <button
                          className="btn btn-sm btn-outline-info"
                          onClick={() => handleViewProgress(task)}
                        >
                          <i className="bi bi-people me-1"></i>
                          متابعة إنجاز الطلاب
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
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
                {isStudent
                  ? "ابدأ بإضافة أول مهمة شخصية لك"
                  : "يمكنك إضافة مهمة أكاديمية للقسم"}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Student Progress Modal */}

      {progressTask && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  متابعة إنجاز الطلاب
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeProgress}
                ></button>
              </div>

              <div className="modal-body">
                <h6 className="fw-bold mb-3">
                  {progressTask.title}
                </h6>

                {progressLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-2">
                      جاري تحميل بيانات الطلاب...
                    </p>
                  </div>
                ) : progressData ? (
                  <>
                    <div className="row g-3 mb-4">
                      <div className="col-6 col-md-3">
                        <div className="card border-0 bg-light">
                          <div className="card-body text-center">
                            <h4 className="fw-bold">
                              {progressData.summary.totalStudents}
                            </h4>
                            <small>إجمالي الطلاب</small>
                          </div>
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <div className="card border-0 bg-light">
                          <div className="card-body text-center">
                            <h4 className="fw-bold text-success">
                              {progressData.summary.completed}
                            </h4>
                            <small>مكتملة</small>
                          </div>
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <div className="card border-0 bg-light">
                          <div className="card-body text-center">
                            <h4 className="fw-bold text-primary">
                              {progressData.summary.inProgress}
                            </h4>
                            <small>قيد التنفيذ</small>
                          </div>
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <div className="card border-0 bg-light">
                          <div className="card-body text-center">
                            <h4 className="fw-bold text-warning">
                              {progressData.summary.pending}
                            </h4>
                            <small>لم تبدأ</small>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="fw-bold">
                          نسبة الإنجاز
                        </span>

                        <span className="fw-bold text-success">
                          {progressData.summary.completionPercentage}%
                        </span>
                      </div>

                      <div
                        className="progress"
                        style={{ height: "12px" }}
                      >
                        <div
                          className="progress-bar bg-success"
                          role="progressbar"
                          style={{
                            width: `${progressData.summary.completionPercentage}%`,
                          }}
                          aria-valuenow={
                            progressData.summary.completionPercentage
                          }
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                    </div>

                    <h6 className="fw-bold mb-3">
                      تفاصيل الطلاب
                    </h6>

                    {progressData.students.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table table-hover align-middle">
                          <thead>
                            <tr>
                              <th>الطالب</th>
                              <th>البريد الإلكتروني</th>
                              <th>الحالة</th>
                            </tr>
                          </thead>

                          <tbody>
                            {progressData.students.map((student) => (
                              <tr key={student.studentId}>
                                <td>{student.name}</td>
                                <td>{student.email}</td>
                                <td>
                                  <span
                                    className={`badge ${
                                      student.status === "Completed"
                                        ? "text-bg-success"
                                        : student.status === "In Progress"
                                          ? "text-bg-primary"
                                          : "text-bg-warning"
                                    }`}
                                  >
                                    {statusLabels[student.status]}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-muted text-center py-3">
                        لا يوجد طلاب مسجلون في هذا القسم حتى الآن.
                      </p>
                    )}
                  </>
                ) : null}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={closeProgress}
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
