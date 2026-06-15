import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Dumbbell, Zap, ShieldCheck, Clock, ArrowRight, Flame, Sparkles, Trophy } from "lucide-react";
import { listPlans, getSessionId } from "@/lib/api";

const focusText = (targets = []) => {
  if (!targets.length) return "Workout";
  return targets.slice(0, 3).join(" + ");
};

const daysAgo = (iso) => {
  const ms = Date.now() - new Date(iso).getTime();
  const d = Math.floor(ms / 86400000);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  return `${d} days ago`;
};

export default function Landing() {
  const [nudge, setNudge] = useState(false);
  const [lastPlan, setLastPlan] = useState(null);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    listPlans(getSessionId())
      .then((plans) => {
        if (plans && plans.length) {
          setLastPlan(plans[0]);
          setSessionCount(plans.length);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setNudge(true);
      setTimeout(() => setNudge(false), 1200);
    }, 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <main data-testid="landing-page" className="relative overflow-hidden">
      {/* Animated background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-green-500/20 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -left-40 h-[420px] w-[420px] rounded-full bg-green-400/10 blur-[120px]"
      />

      <section className="relative">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 pt-14 sm:pt-20 pb-10 sm:pb-16">
          {/* Micro social-proof badge */}
          <div
            data-testid="hero-badge"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-green-500/40 bg-green-500/10 text-green-300 text-[11px] uppercase tracking-[0.22em] shadow-[0_0_24px_rgba(34,197,94,0.25)]"
          >
            <Flame size={12} /> 1,200+ workouts generated
          </div>

          {/* Hero headline */}
          <h1
            data-testid="hero-headline"
            className="mt-6 font-heading text-5xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-tight"
            style={{
              textShadow:
                "0 0 1px rgba(74,222,128,0.15), 0 0 40px rgba(34,197,94,0.15)",
            }}
          >
            THE FUTURE <br className="sm:hidden" /> OF FITNESS <br />
            <span
              className="text-green-400"
              style={{ textShadow: "0 0 30px rgba(74,222,128,0.45)" }}
            >
              IS HERE.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base sm:text-lg text-white/70">
            Built for <span className="text-white">Weight loss, Muscle gain, Fat loss, Mobility,</span> and{" "}
            <span className="text-white">Real-world strength</span>.
          </p>

          {/* USP highlight */}
          <div
            data-testid="usp-banner"
            className="mt-5 inline-flex items-center gap-2 rounded-sm bg-green-500 text-black font-semibold px-4 py-2.5 text-sm sm:text-base"
            style={{ boxShadow: "0 0 30px rgba(34,197,94,0.35)" }}
          >
            🔥 1,200+ workouts generated just for you, powered by Dr. Ashu 🌱
          </div>

          {/* CTA */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              to="/intake"
              data-testid="get-started-btn"
              className={`group relative inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm bg-green-500 text-black font-bold transition-all duration-500 hover:-translate-y-0.5 ${nudge ? "cta-nudge" : ""}`}
              style={{
                boxShadow:
                  "0 0 0 1px rgba(74,222,128,0.6), 0 0 35px rgba(34,197,94,0.55), 0 0 80px rgba(34,197,94,0.25)",
              }}
            >
              Start Training <Zap size={18} className={`transition-transform ${nudge ? "cta-arrow-nudge" : "group-hover:rotate-12"}`} />
            </Link>
          </div>

          {/* Returning-user stats */}
          {(lastPlan || sessionCount > 0) && (
            <div className="mt-6 flex flex-wrap gap-3" data-testid="returning-stats">
              {sessionCount > 0 && (
                <div
                  data-testid="session-counter"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border border-green-500/40 bg-green-500/[0.08] text-green-300"
                >
                  <Trophy size={15} className="text-green-400" />
                  <span className="text-sm font-semibold tabular-nums">
                    {sessionCount} {sessionCount === 1 ? "Session" : "Sessions"} Completed
                  </span>
                </div>
              )}
              {lastPlan && (
                <Link
                  to={`/plan/${lastPlan.id}`}
                  data-testid="last-session-chip"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border border-white/10 bg-white/[0.03] hover:border-green-500/40 hover:bg-green-500/[0.05] transition-colors"
                >
                  <Clock size={15} className="text-green-400/80" />
                  <span className="text-sm text-white/80">
                    <span className="text-white/55 mr-1">Last session:</span>
                    {focusText(lastPlan.intake?.targets)} · {lastPlan.intake?.duration_minutes} mins · {daysAgo(lastPlan.created_at)}
                  </span>
                </Link>
              )}
            </div>
          )}

          {/* Quote */}
          <blockquote className="mt-14 max-w-xl border-l-2 border-green-500 pl-4 text-white/85 italic">
            &ldquo;The 3D effect — Determination, Discipline &amp; Dedication can move mountains 💪🏽&rdquo;
            <div className="not-italic mt-2 text-xs uppercase tracking-[0.22em] text-green-400/80">— Dr. Ashu</div>
          </blockquote>
        </div>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-6xl px-5 sm:px-6 pb-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: Dumbbell, title: "Personal", text: "Tuned to your goal, level & equipment." },
            { icon: Clock, title: "Fast", text: "10-min HIIT or 60-min full sessions." },
            { icon: ShieldCheck, title: "Safe", text: "Injury-aware, science-backed." },
            { icon: Sparkles, title: "Premium", text: "Crafted by Dr. Ashu himself." },
          ].map((f, i) => (
            <div
              key={f.title}
              data-testid={`feature-card-${i}`}
              className="grain border border-white/10 bg-[#0c0c0c]/80 p-5 hover:border-green-500/40 transition-colors"
            >
              <f.icon className="text-green-400" size={20} />
              <div className="mt-3 font-heading text-2xl tracking-wide">{f.title}</div>
              <p className="mt-1 text-[13px] text-white/55 leading-snug">{f.text}</p>
            </div>
          ))}
        </div>

        <div
          className="mt-12 relative overflow-hidden border border-green-500/25 bg-gradient-to-br from-green-500/10 to-transparent p-6 sm:p-8"
        >
          <div
            aria-hidden
            className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-green-500/20 blur-3xl"
          />
          <div className="relative">
            <div className="font-heading text-3xl sm:text-4xl">READY IN UNDER A MINUTE.</div>
            <p className="mt-2 text-white/70 text-sm sm:text-base">
              Tell us your goal, time & injuries. We do the rest.
            </p>
            <Link
              to="/intake"
              data-testid="cta-bottom-btn"
              className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-green-500 text-black font-bold hover:-translate-y-0.5 transition-transform"
              style={{
                boxShadow: "0 0 25px rgba(34,197,94,0.45)",
              }}
            >
              Start Training <Zap size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
