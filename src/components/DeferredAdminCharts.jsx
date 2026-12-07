
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const AdminDashboardCharts = lazy(
  () => import("./AdminDashboardCharts")
);

function DeferredAdminCharts({ departmentData, yearData, colors }) {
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
      { rootMargin: "200px 0px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} style={{ minHeight: 320 }}>
      {shouldLoad ? (
        <Suspense
          fallback={
            <div className="overview-panel empty-chart">
              جاري تحميل الرسوم البيانية...
            </div>
          }
        >
          <AdminDashboardCharts
            departmentData={departmentData}
            yearData={yearData}
            colors={colors}
          />
        </Suspense>
      ) : (
        <div className="overview-panel empty-chart">
          الرسوم البيانية ستظهر عند الوصول إليها
        </div>
      )}
    </div>
  );
}

export default DeferredAdminCharts;
