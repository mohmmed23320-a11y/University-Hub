import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  createAcademicRecord, deleteAcademicRecord, getAcademicHistory, getAcademicOverview,
  getAcademicRecords, getAcademicSettings, getAcademicStatistics, updateAcademicRecord,
} from "../services/academicService";
import AcademicOverview from "../components/academic/AcademicOverview";
import GPACalculator from "../components/academic/GPACalculator";
import AcademicHistory from "../components/academic/AcademicHistory";
import GradeEditor from "../components/academic/GradeEditor";
import FinalExamCalculator from "../components/academic/FinalExamCalculator";
import GradeSimulator from "../components/academic/GradeSimulator";
import AcademicAnalytics from "../components/academic/AcademicAnalytics";
import GradeScaleTable from "../components/academic/GradeScaleTable";
import AcademicReport from "../components/academic/AcademicReport";
import AcademicSettingsPanel from "../components/academic/AcademicSettingsPanel";
import "../styles/AcademicHub.css";

function AcademicHub() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [records, setRecords] = useState([]);
  const [history, setHistory] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [busyId, setBusyId] = useState("");

  const refreshData = useCallback(async () => {
    const results = await Promise.allSettled([getAcademicOverview(), getAcademicRecords(), getAcademicHistory(), getAcademicStatistics(), getAcademicSettings()]);
    const [overviewResult, recordsResult, historyResult, statsResult, settingsResult] = results;
    if (overviewResult.status === "fulfilled") setOverview(overviewResult.value.overview);
    if (recordsResult.status === "fulfilled") setRecords(recordsResult.value.records || []);
    if (historyResult.status === "fulfilled") setHistory(historyResult.value.history || []);
    if (statsResult.status === "fulfilled") setStatistics(statsResult.value.statistics);
    if (settingsResult.status === "fulfilled") setSettings(settingsResult.value.settings);
    const failed = results.filter((result) => result.status === "rejected").length;
    setError(failed ? "في بيانات أكاديمية تعذر تحميلها. جرّب تحديث الصفحة؛ الحسابات المحفوظة لا تتغير." : "");
    setLoading(false);
  }, []);

  useEffect(() => { void Promise.resolve().then(refreshData); }, [refreshData]);

  const openCreate = () => { setEditingRecord(null); setShowEditor(true); };
  const openEdit = (record) => { setEditingRecord(record); setShowEditor(true); };
  const saveRecord = async (payload) => {
    if (editingRecord?._id) await updateAcademicRecord(editingRecord._id, payload);
    else await createAcademicRecord(payload);
    await refreshData();
  };
  const removeRecord = async (record) => {
    setBusyId(record._id);
    try { await deleteAcademicRecord(record._id); await refreshData(); }
    catch (requestError) { setError(requestError.response?.data?.message || "تعذر حذف النتيجة."); }
    finally { setBusyId(""); }
  };

  return <div className="academic-hub" dir="rtl">
    <header className="academic-page-header"><div><span className="academic-eyebrow">Fayoum University · Faculty of Education</span><h1>المعدل والنتائج</h1><p>متابعة شخصية للمعدلات والدرجات والتقدم الأكاديمي.</p></div><button type="button" className="btn btn-outline-secondary" onClick={refreshData} disabled={loading}><i className="bi bi-arrow-clockwise ms-1" />تحديث</button></header>
    <nav className="academic-section-nav" aria-label="أقسام الصفحة">{[["academic-overview", "نظرة عامة"], ["academic-calculator", "حساب المعدل"], ["academic-history", "درجاتي"], ["final-exam-calculator", "حاسبة الفاينال"], ["grade-simulator", "محاكاة"], ["academic-analytics", "الإحصائيات"], ["academic-settings", "الإعدادات"]].map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
    {error && <div className="academic-inline-warning" role="status">{error}</div>}
    {loading ? <div className="academic-loading-grid" aria-label="جاري تحميل البيانات الأكاديمية"><div className="academic-card academic-loading" /><div className="academic-card academic-loading" /><div className="academic-card academic-loading" /></div> : <>
      <AcademicOverview user={user} overview={overview} />
      <div className="academic-primary-grid">
        <GPACalculator overview={overview} />
        <GradeScaleTable />
      </div>
      <AcademicHistory history={history} onCreate={openCreate} onEdit={openEdit} onDelete={removeRecord} busyId={busyId} />
      <div className="academic-secondary-grid">
        <FinalExamCalculator />
        <GradeSimulator key={`${overview?.remainingGraduationHours || 0}-${overview?.cumulativeGpa || 0}`} overview={overview} />
      </div>
      <AcademicAnalytics statistics={statistics} />
      <AcademicReport user={user} overview={overview} records={records} />
      {settings && <AcademicSettingsPanel settings={settings} onChanged={refreshData} />}
    </>}
    {showEditor && <GradeEditor key={editingRecord?._id || "new"} open={showEditor} record={editingRecord} onClose={() => setShowEditor(false)} onSaved={saveRecord} />}
  </div>;
}

export default AcademicHub;
