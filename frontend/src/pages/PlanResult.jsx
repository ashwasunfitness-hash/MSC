import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Download, FileText, Image as ImageIcon, RefreshCcw, AlertTriangle, ShieldAlert, Leaf } from "lucide-react";
import { getPlan } from "@/lib/api";
import PlanView from "@/components/PlanView";

export default function PlanResult() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const planRef = useRef(null);

  useEffect(() => {
    let active = true;
    getPlan(planId)
      .then((p) => { if (active) setPlan(p); })
      .catch((e) => toast.error(e?.response?.data?.detail || "Plan not found"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [planId]);

  const downloadPng = async () => {
    if (!planRef.current) return;
    setDownloading("png");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(planRef.current, { backgroundColor: "#050505", scale: 2 });
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `my-strength-coach-${planId.slice(0, 8)}.png`;
      link.click();
    } catch (e) {
      toast.error("Could not export PNG");
    } finally { setDownloading(null); }
  };

  const downloadPdf = async () => {
    if (!planRef.current) return;
    setDownloading("pdf");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");
      const canvas = await html2canvas(planRef.current, { backgroundColor: "#050505", scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * pageW) / canvas.width;
      let heightLeft = imgH;
      let position = 0;
      pdf.addImage(imgData, "PNG", 0, position, imgW, imgH);
      heightLeft -= pageH;
      while (heightLeft > 0) {
        position = heightLeft - imgH;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgW, imgH);
        heightLeft -= pageH;
      }
      pdf.save(`my-strength-coach-${planId.slice(0, 8)}.pdf`);
    } catch (e) {
      toast.error("Could not export PDF");
    } finally { setDownloading(null); }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <Loader2 className="animate-spin text-green-400" />
      </div>
    );
  }
  if (!plan) {
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <p className="text-white/70">Plan not found.</p>
        <Link to="/" className="btn-primary mt-4 inline-block">Go home</Link>
      </div>
    );
  }

  return (
    <main data-testid="plan-result-page" className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-green-400/80">
          <Leaf size={14} /> Your Plan
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            data-testid="download-pdf-btn"
            onClick={downloadPdf}
            disabled={downloading !== null}
            className="btn-ghost inline-flex items-center gap-2 text-sm"
          >
            {downloading === "pdf" ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />}
            PDF
          </button>
          <button
            data-testid="download-png-btn"
            onClick={downloadPng}
            disabled={downloading !== null}
            className="btn-ghost inline-flex items-center gap-2 text-sm"
          >
            {downloading === "png" ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />}
            PNG
          </button>
          <button
            data-testid="new-plan-btn"
            onClick={() => navigate("/intake")}
            className="btn-primary inline-flex items-center gap-2 text-sm"
          >
            <RefreshCcw size={15} /> New Plan
          </button>
        </div>
      </div>

      <div ref={planRef} className="bg-[#050505] p-1">
        <PlanView plan={plan} />
      </div>
    </main>
  );
}
