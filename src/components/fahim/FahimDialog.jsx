import { useEffect, useRef } from "react";

export default function FahimDialog({ title, close, children, drawer }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog className={"fh-dialog" + (drawer ? " fh-drawer" : "")} ref={ref} aria-label={title}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <header className="fh-line"><h2>{title}</h2>
        <button className="fh-btn fh-end" onClick={close} aria-label="إغلاق"><i className="bi bi-x-lg" /></button>
      </header>
      {children}
    </dialog>
  );
}
