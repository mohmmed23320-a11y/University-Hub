import { useState } from "react";
import { widgets, reorder } from "../../utils/dashboard";
import { saveLayout } from "../../services/dashboardService";
import { Dialog, Icon } from "./Shared";

export default function Customize({ layout, refresh, close }) {
  const [order, setOrder] = useState(layout.order);
  const [hidden, setHidden] = useState(layout.hidden);
  return <Dialog title="تخصيص اللوحة" submit="حفظ الترتيب" close={close} save={async () => {
    await saveLayout({ order, hidden }); refresh();
  }}>
    <small>اختار الأقسام اللي تظهر وغيّر ترتيبها بالأسهم.</small>
    <div>{order.map((id, i) => <div key={id} className="dh-line dh-row">
      <label className="dh-fill dh-check"><input type="checkbox" checked={!hidden.includes(id)}
        disabled={hidden.length === order.length - 1 && !hidden.includes(id)}
        onChange={(e) => setHidden(e.target.checked ? hidden.filter((k) => k !== id) : [...hidden, id])} />{widgets[id][0]}</label>
      {[-1, 1].map((direction) => <button key={direction} type="button" className="dh-icon" aria-label={(direction === 1 ? "تأخير " : "تقديم ") + widgets[id][0]}
        disabled={!order[i + direction]} onClick={() => setOrder(reorder(order, i, direction))}>
        <Icon name={direction === 1 ? "arrow-down" : "arrow-up"} /></button>)}
    </div>)}</div>
    <button type="button" className="dh-link" onClick={() => { setOrder(Object.keys(widgets)); setHidden([]); }}>استعادة الترتيب الافتراضي</button>
  </Dialog>;
}
