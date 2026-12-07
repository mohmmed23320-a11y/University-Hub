
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const TasksChart = lazy(() => import("./TasksChart"));

function DeferredTasksChart({ completed, pending }) {
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;

    const element = containerRef.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "200px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div
      ref={containerRef}
      style={{ minHeight: 360 }}
    >
      {shouldLoad ? (
        <Suspense
          fallback={
            <div
              className="card dashboard-card tasks-chart-card h-100"
              style={{
                minHeight: 360,
                display: "grid",
                placeItems: "center",
              }}
            >
              <div className="dashboard-empty">
                جاري تحميل الرسم البياني...
              </div>
            </div>
          }
        >
          <TasksChart
            completed={completed}
            pending={pending}
          />
        </Suspense>
      ) : (
        <div
          className="card dashboard-card tasks-chart-card h-100"
          style={{
            minHeight: 360,
            display: "grid",
            placeItems: "center",
          }}
        >
          <div className="dashboard-empty">
            الرسم البياني سيظهر عند الوصول إليه
          </div>
        </div>
      )}
    </div>
  );
}

export default DeferredTasksChart;
