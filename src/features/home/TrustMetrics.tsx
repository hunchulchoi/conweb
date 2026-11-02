import { useEffect, useRef } from "react";
import { trustMetrics } from "../../content/expertise";

export function TrustMetrics() {
  const root = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const values = Array.from(element.querySelectorAll<HTMLElement>("[data-metric-value]"));
    let frame: number | undefined;
    let observer: IntersectionObserver | undefined;
    let done = false;
    let disposed = false;
    let reduced: MediaQueryList | undefined;
    let print: MediaQueryList | undefined;
    const setValue = (element: HTMLElement, value: number) => {
      const text = String(value);
      if (element.textContent !== text) element.textContent = text;
    };
    const finish = () => {
      done = true;
      if (frame !== undefined) { try { window.cancelAnimationFrame(frame); } catch { /* final values remain available */ } }
      frame = undefined;
      try { observer?.disconnect(); } catch { /* final values remain available */ }
      values.forEach((value, index) => setValue(value, trustMetrics[index].value));
    };
    const onReduced = () => { if (reduced?.matches) finish(); };
    const onPrint = () => { if (print?.matches) finish(); };
    const onBeforePrint = () => finish();
    try {
      reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      print = window.matchMedia?.("print");
      window.addEventListener("beforeprint", onBeforePrint);
      reduced?.addEventListener?.("change", onReduced);
      print?.addEventListener?.("change", onPrint);
      if (reduced?.matches || print?.matches || typeof IntersectionObserver === "undefined" || typeof window.requestAnimationFrame !== "function" || typeof window.cancelAnimationFrame !== "function") {
        finish();
      } else {
        observer = new IntersectionObserver((entries) => {
          if (done || disposed || !entries.some((entry) => entry.isIntersecting)) return;
          try { observer?.disconnect(); } catch { finish(); return; }
          let start: number | undefined;
          const tick = (time: number) => {
            if (done || disposed) return;
            try {
              start ??= time;
              const progress = Math.min((time - start) / 900, 1);
              const eased = 1 - (1 - progress) ** 3;
              values.forEach((value, index) => {
                const metric = trustMetrics[index];
                if (!("animate" in metric) || metric.animate !== false) setValue(value, Math.round(metric.value * eased));
              });
              if (progress >= 1) finish();
              else frame = window.requestAnimationFrame(tick);
            } catch { finish(); }
          };
          try { frame = window.requestAnimationFrame(tick); } catch { finish(); }
        }, { threshold: 0.05 });
        observer.observe(element);
      }
    } catch { finish(); }
    return () => {
      disposed = true;
      finish();
      window.removeEventListener("beforeprint", onBeforePrint);
      reduced?.removeEventListener?.("change", onReduced);
      print?.removeEventListener?.("change", onPrint);
    };
  }, []);

  return (
    <section className="trust-metrics" aria-label="데모 지표">
      <div className="container">
        <p className="trust-metrics__notice">DEMO · 실제 실적 아님</p>
        <dl className="trust-metrics__grid" ref={root}>
          {trustMetrics.map((metric) => (
            <div className="trust-metrics__cell" key={metric.label}>
              <dt>{metric.label}</dt>
              <dd>
                <span className="trust-metrics__number" aria-hidden="true"><span data-metric-value>{metric.value}</span>{metric.suffix}</span>
                <span className="trust-metrics__accessible">{metric.value}{metric.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
