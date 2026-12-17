import { useState } from "react";
import { updateAcademicSettings } from "../../services/academicService";

function AcademicSettingsPanel({ settings, onChanged }) {
  const [form, setForm] = useState(settings || {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      await updateAcademicSettings({ ...form, previousCgpa: Number(form.previousCgpa || 0), previousGpaHours: Number(form.previousGpaHours || 0), graduationCreditHours: Number(form.graduationCreditHours || 132), minimumGraduationCgpa: Number(form.minimumGraduationCgpa ?? 2) });
      setMessage("اتحفظت تفضيلات الحساب."); onChanged?.();
    } catch (requestError) { setError(requestError.response?.data?.message || "تعذر حفظ التفضيلات؛ راجع البيانات وحاول تاني."); }
    finally { setSaving(false); }
  };

  return <section className="academic-card" id="academic-settings">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">اختياراتك للحالات غير المحسومة</span><h2>إعدادات الحساب الأكاديمي</h2></div></div>
    {error && <div className="academic-inline-warning" role="alert">{error}</div>}{message && <div className="academic-success" role="status">{message}</div>}
    <form onSubmit={save}>
      <div className="academic-form-grid">
        <label>معاملة محاولات المقرر المتكرر<select className="form-select" value={form.repeatAttemptPolicy || "review"} onChange={(e) => update("repeatAttemptPolicy", e.target.value)}><option value="review">إيقاف الحساب للمادة المكررة لحد ما أختار</option><option value="include_all">احتساب كل المحاولات</option><option value="latest_attempt">احتساب أحدث محاولة</option><option value="best_grade">احتساب أفضل تقدير</option></select><small>اختيار مراجعة يستبعد المادة المكررة مؤقتًا ويعلّم المعدل كتقديري.</small></label>
        <label>معدل سابق اختياري<input className="form-control" type="number" min="0" max="4" step="0.01" value={form.previousCgpa || 0} onChange={(e) => update("previousCgpa", e.target.value)} /></label>
        <label>ساعات المعدل السابقة<input className="form-control" type="number" min="0" max="200" step="0.25" value={form.previousGpaHours || 0} onChange={(e) => update("previousGpaHours", e.target.value)} /></label>
        <label>آخر سنة مشمولة في المعدل السابق<input className="form-control" value={form.priorThroughAcademicYear || ""} onChange={(e) => update("priorThroughAcademicYear", e.target.value)} placeholder="مثال: 2024/2025" /></label>
      </div>
      <p className="academic-footnote">تحديد آخر سنة يمنع احتساب السجلات التاريخية نفسها مرة تانية ضمن المعدل السابق. لازم تدخل المعدل والساعات معًا.</p>
      <div className="academic-form-grid academic-program-settings"><label>ساعات البرنامج المطلوبة<input className="form-control" type="number" min="1" max="500" step="0.25" value={form.graduationCreditHours ?? 132} onChange={(e) => update("graduationCreditHours", e.target.value)} /></label><label>الحد الأدنى لمعدل التخرج<input className="form-control" type="number" min="0" max="4" step="0.01" value={form.minimumGraduationCgpa ?? 2} onChange={(e) => update("minimumGraduationCgpa", e.target.value)} /></label></div>
      <button className="btn academic-primary-btn mt-3" disabled={saving}>{saving ? "جاري الحفظ…" : "حفظ إعدادات الحساب"}</button>
    </form>
  </section>;
}

export default AcademicSettingsPanel;
