import { useState } from "react";
import * as api from "../../services/libraryService";
import LibraryDialog from "./LibraryDialog";

export function PersonalFolders({ library, show }) {
  const { folders, select, folder, busy } = library;
  return (
    <div className="lib-folders">
      <div className="lib-between">
        <h2>مجلداتي</h2>
        <button className="lib-btn lib-primary" onClick={() => show({ mode: "new" })}>
          <i aria-hidden="true" className="bi bi-folder-plus" />مجلد جديد
        </button>
      </div>
      <div className="lib-line">
        {folders.map((item) => (
          <button key={item._id} className="lib-btn" aria-pressed={folder?._id === item._id}
            onClick={() => select("folders", item._id)}>
            <i aria-hidden="true" className="bi bi-folder2-open" />{item.name} ({item.resourceCount})
          </button>
        ))}
      </div>
      {folder && <div className="lib-line">
        <strong>{folder.name}</strong>
        <button disabled={busy} className="lib-btn" onClick={() => show({ mode: "rename", folder })}>تغيير الاسم</button>
        <button disabled={busy} className="lib-btn lib-danger" onClick={() => show({ mode: "delete", folder })}>حذف المجلد</button>
      </div>}
    </div>
  );
}

export function FolderDialog({ library, dialog, close }) {
  const { folder, item, mode } = dialog;
  const { busy, mutate, error, folders, select } = library;
  const [name, setName] = useState(folder?.name || "");
  const title = { new: "مجلد جديد", rename: "تغيير اسم المجلد", delete: "حذف المجلد", save: "حفظ في مجلد" }[mode];

  async function submit(event) {
    event.preventDefault();
    let response;
    if (mode === "delete") {
      response = await mutate(() => api.deleteLibraryFolder(folder._id), "تم حذف المجلد", true);
      if (response) select("folders");
    } else if (mode === "rename") {
      response = await mutate(() => api.updateLibraryFolder(folder._id, name.trim()), "تم تغيير الاسم", true);
    } else {
      response = await mutate(() => api.createLibraryFolder(name.trim()), "تم إنشاء المجلد", true);
      if (response && item) {
        setName("");
        response = await mutate(() => api.addResourceToFolder(response.folder._id, item._id), "تم حفظ الملف في المجلد", true);
      } else if (response) select("folders", response.folder._id);
    }
    if (response) close();
  }

  return (
    <LibraryDialog title={title} onClose={close}>
      {item && <>
        <strong>{item.title}</strong>
        <div className="lib-folder-options">
          {folders.map(({ _id, name, resources }) => {
            const saved = resources.includes(item._id);
            const action = saved ? api.removeResourceFromFolder : api.addResourceToFolder;
            return <button key={_id} className="lib-btn" disabled={busy} aria-pressed={saved}
              onClick={() => mutate(() => action(_id, item._id), saved ? "تمت الإزالة من المجلد" : "تمت الإضافة للمجلد", true)}>
              <i aria-hidden="true" className={"bi " + (saved ? "bi-check-square" : "bi-square")} />{name}
            </button>;
          })}
        </div>
      </>}
      <form className="lib-folder-form" onSubmit={submit}>
        {mode === "delete"
          ? <p>حذف «{folder.name}» من مجلداتك؟ هتفضل الملفات الأصلية موجودة في المكتبة.</p>
          : <label>{item ? "أو أنشئ مجلدًا جديدًا" : "اسم المجلد"}
            <input className="form-control mt-2" value={name} maxLength={80} required onChange={(e) => setName(e.target.value)} />
          </label>}
        {error && <div role="alert" className="lib-warning">{error}</div>}
        <div className="lib-line">
          <button className={"lib-btn " + (mode === "delete" ? "lib-danger" : "lib-primary")}
            disabled={busy || !name.trim()}>{mode === "delete" ? "تأكيد الحذف" : item ? "إنشاء وحفظ" : "حفظ"}</button>
          <button type="button" className="lib-btn" onClick={close}>{item ? "تم" : "إلغاء"}</button>
        </div>
      </form>
    </LibraryDialog>
  );
}
