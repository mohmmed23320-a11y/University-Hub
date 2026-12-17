import { useEffect, useRef } from "react";

export default function LibraryDialog({ title, onClose, wide, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} className={"lib-dialog" + (wide ? " lib-wide" : "")}
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="lib-between lib-dialog-title">
        <h2>{title}</h2>
        <button className="lib-btn" aria-label="إغلاق" onClick={onClose}><i aria-hidden="true" className="bi bi-x-lg" /></button>
      </div>
      {children}
    </dialog>
  );
}
