import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/useNotifications";
import { readNotices, writeNotices } from "../../services/dashboardService";
import { message } from "../../utils/dashboard";
import { Dialog, Icon } from "./Shared";
import "../../styles/StudentHome.css";

const options = {
  enabled: "تفعيل إشعارات الحساب", tasks: "المهام والتكليفات المتأخرة والقادمة",
  lectures: "المحاضرات", exams: "الامتحانات", events: "المواعيد الشخصية",
  resources: "الملفات الجديدة", updates: "تحديث الملفات", goals: "أهداف اليوم",
  announcements: "إعلانات الإدارة", browser: "تنبيهات المتصفح أثناء استخدام المنصة",
};
const leads = { taskLead: "المهام", lectureLead: "المحاضرات", examLead: "الامتحانات" };

export default function NoticePreferences() {
  const { user } = useAuth();
  const { deviceEnabled } = useNotifications();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  if (user?.role !== "student") return null;
  async function load() {
    setStatus("");
    setLoading(true);
    try { setForm(await readNotices()); }
    catch (error) { setStatus(message(error)); }
    finally { setLoading(false); }
  }
  async function save(values) {
    const patch = { quietStart: values.quietStart, quietEnd: values.quietEnd, goalTime: values.goalTime };
    for (const name of Object.keys(options)) patch[name] = values[name] === "on";
    for (const name of Object.keys(leads)) patch[name] = Number(values[name]);
    if (patch.enabled && patch.browser && (typeof Notification === "undefined" ||
        (Notification.permission !== "granted" && await Notification.requestPermission() !== "granted"))) {
      throw Error("المتصفح لم يسمح بالتنبيهات. اسمح بها من المتصفح أو ألغِ اختيارها.");
    }
    await writeNotices(patch);
    setStatus("تم حفظ تفضيلات الإشعارات");
  }
  return <div className="dh-preferences" dir="rtl">
    <button className="btn btn-outline-secondary" disabled={loading} onClick={load}>
      <Icon name="sliders" /> {loading ? "جاري التحميل…" : "تفضيلات الإشعارات"}
    </button>
    {status && <small className="d-block" role="status">{status}</small>}
    {form && <Dialog title="تفضيلات الإشعارات" submit="حفظ التفضيلات" save={save} close={() => setForm(null)}>
      {!deviceEnabled && <p>عرض الإشعارات متوقف على الجهاز ده. تقدر تفعّله من الإعدادات.</p>}
      <div className="dh-fields">{Object.entries(options).map(([name, label]) =>
        <label className="dh-check" key={name}><input name={name} type="checkbox" defaultChecked={form[name]} />{label}</label>)}</div>
      <h3>وقت التذكير قبل الموعد بالدقائق</h3>
      <div className="dh-fields">{Object.entries(leads).map(([name, label]) =>
        <label key={name}>{label}<input type="number" required min="1" max="1440" name={name} defaultValue={form[name]} /></label>)}
        <label>تذكير هدف اليوم<input type="time" name="goalTime" required defaultValue={form.goalTime} /></label>
      </div>
      <div className="dh-fields">
        <label>بداية الهدوء<input type="time" name="quietStart" defaultValue={form.quietStart} /></label>
        <label>نهاية الهدوء<input type="time" name="quietEnd" defaultValue={form.quietEnd} /></label>
      </div>
      <small>كل المواعيد بتوقيت القاهرة. اترك حقلي الهدوء فارغين لإيقاف ساعات الهدوء. تذكير المهمة المخصص له الأولوية.</small>
    </Dialog>}
  </div>;
}
