import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Trash2, ArrowRight, Dumbbell } from "lucide-react";
import { listPlans, deletePlan, getSessionId } from "@/lib/api";

export default function History() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listPlans(getSessionId())
      .then(setPlans)
      .catch(() => toast.error("Could not load history"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    try {
      await deletePlan(id, getSessionId());
      setPlans((p) => p.filter((x) => x.id !== id));
      toast.success("Plan deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <main data-testid="history-page" className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="font-heading text-4xl sm:text-5xl tracking-tight">YOUR PLANS</h1>
      <p className="text-white/60 mt-1 text-sm">Every plan you generate is saved on this device.</p>

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="animate-spin text-green-400" /></div>
      ) : plans.length === 0 ? (
        <div className="mt-10 grain border border-white/10 bg-[#0c0c0c] p-8 text-center">
          <Dumbbell className="mx-auto text-green-400 mb-3" />
          <p className="text-white/70">No plans yet.</p>
          <Link to="/intake" className="btn-primary mt-4 inline-flex items-center gap-2">
            Generate your first plan <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3" data-testid="history-list">
          {plans.map((p) => (
            <li
              key={p.id}
              data-testid={`history-item-${p.id}`}
              className="grain border border-white/10 bg-[#0c0c0c] p-4 sm:p-5 flex items-center justify-between gap-3 hover:border-green-500/40 transition-colors"
            >
              <Link to={`/plan/${p.id}`} className="flex-1 min-w-0">
                <div className="font-heading text-xl tracking-wide truncate">
                  {p.intake?.targets?.join(" + ") || "Workout"} · {p.intake?.duration_minutes} min
                </div>
                <div className="text-xs text-white/50 mt-0.5">
                  {new Date(p.created_at).toLocaleString()} · {p.intake?.experience} · {p.intake?.location}
                </div>
              </Link>
              <button
                data-testid={`delete-plan-${p.id}`}
                onClick={() => remove(p.id)}
                className="p-2 text-white/50 hover:text-red-400 transition-colors"
                aria-label="Delete plan"
              >
                <Trash2 size={16} />
              </button>
              <Link
                to={`/plan/${p.id}`}
                className="btn-ghost inline-flex items-center gap-1 text-sm"
                data-testid={`open-plan-${p.id}`}
              >
                Open <ArrowRight size={14} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
