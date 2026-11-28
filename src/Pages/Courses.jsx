
import { useEffect, useState } from "react";

import CourseCard from "../components/CourseCard";
import coursesData from "../data/coursesData";

import { useNotifications } from "../context/NotificationsContext";

function Courses() {

  // استخدام نظام الإشعارات
  const { addNotification } = useNotifications();

  // قراءة المواد المحفوظة أو استخدام البيانات الافتراضية
  const [courses, setCourses] = useState(() => {
    const savedCourses = localStorage.getItem("courses");

    return savedCourses
      ? JSON.parse(savedCourses)
      : coursesData;
  });

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    instructor: "",
    code: "",
    progress: 0,
    color: "primary",
    icon: "bi-book",
  });

  // حفظ المواد عند حدوث أي تغيير
  useEffect(() => {
    localStorage.setItem("courses", JSON.stringify(courses));

    window.dispatchEvent(
      new Event("universityHubDataUpdated")
    );
  }, [courses]);

  // التعامل مع تغيير الحقول
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // فتح فورم إضافة مادة
  const handleAdd = () => {
    setEditingCourse(null);

    setFormData({
      title: "",
      instructor: "",
      code: "",
      progress: 0,
      color: "primary",
      icon: "bi-book",
    });

    setShowForm(true);
  };

  // إضافة أو تعديل مادة
  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.instructor.trim() ||
      !formData.code.trim()
    ) {
      alert("من فضلك املأ جميع الحقول");
      return;
    }

    if (editingCourse) {

      // تعديل مادة موجودة
      setCourses((prevCourses) =>
        prevCourses.map((course) =>
          course.id === editingCourse.id
            ? {
                ...formData,
                id: editingCourse.id,
                progress: Number(formData.progress),
              }
            : course
        )
      );

    } else {

      // إضافة مادة جديدة
      const newCourse = {
        ...formData,
        id: Date.now(),
        progress: Number(formData.progress),
      };

      setCourses((prevCourses) => [
        ...prevCourses,
        newCourse,
      ]);

      // إنشاء إشعار عند إضافة المادة
      addNotification({
        title: "تمت إضافة مادة جديدة",
        message: `تمت إضافة مادة ${newCourse.title} بنجاح`,
        type: "success",
      });
    }

    setShowForm(false);
  };

  // فتح فورم التعديل
  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({ ...course });
    setShowForm(true);
  };

  // حذف مادة
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "هل أنت متأكد من حذف هذه المادة؟"
    );

    if (confirmDelete) {
      setCourses((prevCourses) =>
        prevCourses.filter((course) => course.id !== id)
      );
    }
  };

  // البحث
  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container-fluid">

      {/* Page Header */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

        <div>
          <h3 className="fw-bold">المواد الدراسية</h3>

          <p className="text-muted mb-0">
            إدارة ومتابعة المواد الدراسية الخاصة بك
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleAdd}
        >
          <i className="bi bi-plus-lg me-2"></i>
          إضافة مادة
        </button>

      </div>

      {/* Search */}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">

          <div className="input-group">

            <span className="input-group-text bg-white">
              <i className="bi bi-search"></i>
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="ابحث عن مادة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

        </div>
      </div>

      {/* Add and Edit Form */}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">

            <h5 className="fw-bold mb-3">
              {editingCourse
                ? "تعديل المادة"
                : "إضافة مادة جديدة"}
            </h5>

            <form onSubmit={handleSubmit}>

              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">
                    اسم المادة
                  </label>

                  <input
                    type="text"
                    name="title"
                    className="form-control"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    اسم الدكتور
                  </label>

                  <input
                    type="text"
                    name="instructor"
                    className="form-control"
                    value={formData.instructor}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    كود المادة
                  </label>

                  <input
                    type="text"
                    name="code"
                    className="form-control"
                    value={formData.code}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    نسبة التقدم
                  </label>

                  <input
                    type="number"
                    name="progress"
                    className="form-control"
                    min="0"
                    max="100"
                    value={formData.progress}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12 d-flex gap-2">

                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    {editingCourse
                      ? "حفظ التعديلات"
                      : "إضافة المادة"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowForm(false)}
                  >
                    إلغاء
                  </button>

                </div>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* Courses List */}

      <div className="row g-4">

        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))
        ) : (
          <div className="col-12 text-center py-5">

            <i className="bi bi-journal-x fs-1 text-muted"></i>

            <h5 className="mt-3">
              لا توجد مواد دراسية
            </h5>

          </div>
        )}

      </div>

    </div>
  );
}

export default Courses;
