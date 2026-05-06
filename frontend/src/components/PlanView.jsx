import { ShieldAlert, AlertTriangle, Leaf } from "lucide-react";

export default function PlanView({ plan }) {
  const { intake, greeting, session_overview, safety, warm_up, main_workout, cool_down, closing_note, disclaimer } = plan;
  const hasSafety = safety && (safety.show_doctor_notice || (safety.avoid && safety.avoid.length) || (safety.safer_alternatives && safety.safer_alternatives.length) || (safety.intensity_guidance && safety.intensity_guidance.trim()));

  return (
    <article data-testid="plan-view" className="grain border border-white/10 bg-[#0a0a0a]">
      {/* Header */}
      <header className="p-5 sm:p-8 border-b border-white/10">
        <div className="text-xs uppercase tracking-[0.2em] text-green-400/80">Welcome to My Strength Coach</div>
        <h1 className="mt-2 font-heading text-4xl sm:text-5xl leading-tight tracking-tight">{greeting}</h1>
        <div className="mt-3 flex flex-wrap gap-2 text-xs uppercase tracking-[0.15em] text-white/60">
          <Pill>{intake.experience}</Pill>
          <Pill>{intake.duration_minutes} min</Pill>
          <Pill>{intake.location}</Pill>
          {intake.goals.slice(0, 3).map((g) => <Pill key={g}>{g}</Pill>)}
        </div>
      </header>

      {/* Doctor Notice */}
      {safety?.show_doctor_notice && (
        <div data-testid="doctor-notice" className="m-5 sm:m-8 mb-0 border border-red-500/40 bg-red-500/10 p-4">
          <div className="flex items-start gap-2">
            <ShieldAlert className="text-red-400 shrink-0 mt-0.5" size={18} />
            <div>
              <div className="font-heading text-lg tracking-wide text-red-300">IMPORTANT SAFETY NOTICE</div>
              <p className="text-sm text-red-200/90 mt-1">
                Please consult your doctor or healthcare provider before starting this workout plan.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Overview */}
      <section className="p-5 sm:p-8 border-b border-white/10">
        <SectionTitle>Session Overview</SectionTitle>
        <p className="mt-3 text-white/80 leading-relaxed text-[15px]">{session_overview}</p>
      </section>

      {/* Safety callout */}
      {hasSafety && !safety.show_doctor_notice && (
        <section className="p-5 sm:p-8 border-b border-white/10" data-testid="safety-callout">
          <SectionTitle icon={<AlertTriangle className="text-amber-400" size={18} />}>Safety Notes</SectionTitle>
          <SafetyDetails safety={safety} />
        </section>
      )}
      {hasSafety && safety.show_doctor_notice && (
        <section className="p-5 sm:p-8 border-b border-white/10" data-testid="safety-callout">
          <SectionTitle icon={<AlertTriangle className="text-amber-400" size={18} />}>Safety Notes</SectionTitle>
          <SafetyDetails safety={safety} />
        </section>
      )}

      {/* Warm-up */}
      <section className="p-5 sm:p-8 border-b border-white/10">
        <SectionTitle>Warm-Up</SectionTitle>
        <Table headers={["Exercise", "Duration", "Purpose"]} testid="warmup-table">
          {warm_up.map((w, i) => (
            <tr key={i} className="even:bg-white/[0.03]">
              <Td><span className="mr-2">{w.emoji || "🔥"}</span>{w.exercise}</Td>
              <Td className="text-green-400 whitespace-nowrap">{w.duration}</Td>
              <Td className="text-white/70">{w.purpose}</Td>
            </tr>
          ))}
        </Table>
      </section>

      {/* Main workout */}
      <section className="p-5 sm:p-8 border-b border-white/10">
        <SectionTitle>Main Workout</SectionTitle>
        <Table
          headers={["Exercise", "Muscle", "Sets", "Reps", "Tempo", "Rest", "How To"]}
          testid="main-workout-table"
        >
          {main_workout.map((w, i) => (
            <tr key={i} className="even:bg-white/[0.03] align-top">
              <Td><span className="mr-2">{w.emoji || "💪"}</span><span className="font-semibold">{w.exercise}</span></Td>
              <Td className="text-white/60">{w.muscle_group}</Td>
              <Td className="text-green-400">{w.sets}</Td>
              <Td className="text-green-400">{w.reps}</Td>
              <Td className="text-white/70">{w.tempo}</Td>
              <Td className="text-white/70 whitespace-nowrap">{w.rest}</Td>
              <Td className="text-white/70 min-w-[180px]">{w.how_to}</Td>
            </tr>
          ))}
        </Table>
      </section>

      {/* Cool down */}
      <section className="p-5 sm:p-8 border-b border-white/10">
        <SectionTitle>Cool-Down</SectionTitle>
        <Table headers={["Stretch", "Duration"]} testid="cooldown-table">
          {cool_down.map((c, i) => (
            <tr key={i} className="even:bg-white/[0.03]">
              <Td><span className="mr-2">{c.emoji || "🧘"}</span>{c.stretch}</Td>
              <Td className="text-green-400 whitespace-nowrap">{c.duration}</Td>
            </tr>
          ))}
        </Table>
      </section>

      {/* Closing */}
      <section className="p-5 sm:p-8">
        <div className="border-l-2 border-green-500 pl-4">
          <p className="text-white/85 italic leading-relaxed">{closing_note}</p>
          <div className="mt-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-green-400/80">
            <Leaf size={12} /> Dr. Ashu
          </div>
        </div>
        <div className="mt-6 border-t border-white/10 pt-4">
          <p className="text-xs sm:text-sm text-white/55 leading-relaxed" data-testid="plan-disclaimer">
            {disclaimer}
          </p>
        </div>
      </section>
    </article>
  );
}

function Pill({ children }) {
  return <span className="px-2 py-0.5 border border-white/15 rounded-sm">{children}</span>;
}

function SectionTitle({ children, icon }) {
  return (
    <h2 className="font-heading text-2xl sm:text-3xl tracking-wide flex items-center gap-2">
      {icon}{children}
    </h2>
  );
}

function Table({ headers, children, testid }) {
  return (
    <div className="mt-3 overflow-x-auto" data-testid={testid}>
      <table className="w-full text-sm border border-white/10">
        <thead>
          <tr className="bg-white/[0.04]">
            {headers.map((h) => (
              <th key={h} className="text-left px-3 py-2.5 text-[11px] uppercase tracking-[0.15em] text-white/60 border-b border-white/10">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Td({ children, className = "" }) {
  return <td className={`px-3 py-3 border-b border-white/5 ${className}`}>{children}</td>;
}

function SafetyDetails({ safety }) {
  return (
    <div className="mt-3 grid sm:grid-cols-2 gap-3">
      {safety.avoid?.length > 0 && (
        <div className="border border-white/10 p-4">
          <div className="text-xs uppercase tracking-[0.15em] text-red-300/90 mb-2">Avoid</div>
          <ul className="space-y-1 text-sm text-white/80 list-disc list-inside">
            {safety.avoid.map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        </div>
      )}
      {safety.safer_alternatives?.length > 0 && (
        <div className="border border-green-500/30 p-4">
          <div className="text-xs uppercase tracking-[0.15em] text-green-400 mb-2">Safer Alternatives</div>
          <ul className="space-y-1 text-sm text-white/80 list-disc list-inside">
            {safety.safer_alternatives.map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        </div>
      )}
      {safety.intensity_guidance && (
        <div className="border border-white/10 p-4 sm:col-span-2">
          <div className="text-xs uppercase tracking-[0.15em] text-white/60 mb-2">Intensity Guidance</div>
          <p className="text-sm text-white/80">{safety.intensity_guidance}</p>
        </div>
      )}
    </div>
  );
}
