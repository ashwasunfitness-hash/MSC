import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft, ArrowRight, AlertTriangle, Zap } from "lucide-react";
import { generatePlan, getSessionId } from "@/lib/api";

const GOALS = ["Build Muscle", "Lose Fat", "Endurance", "Flexibility", "General Fitness", "Rehabilitation"];
const TARGETS = ["Chest", "Back", "Legs", "Shoulders", "Biceps", "Triceps", "Abs", "Full Body", "HIIT", "Yoga", "Pilates"];
const EQUIPMENT = ["Dumbbells", "Resistance Bands", "Pull-up Bar", "Kettlebells", "Bench", "Skipping Rope", "Yoga Mat", "Stability Ball", "Others"];

const PROFILE_KEY = "msc_profile";
const loadProfile = () => {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null"); } catch { return null; }
};
const saveProfile = (p) => localStorage.setItem(PROFILE_KEY, JSON.stringify(p));

const initial = {
  name: "", gender: "Male", age: "", height_cm: "", weight_kg: "",
  experience: "Beginner",
  goals: [], targets: [],
  duration_minutes: 30,
  location: "Gym",
  equipment: [],
  medical_conditions: "",
};

export default function Intake() {
  const savedProfile = loadProfile();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ ...initial, ...(savedProfile || {}) });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { if (savedProfile) setData((d) => ({ ...d, ...savedProfile })); }, []); // eslint-disable-line

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const toggle = (key, v) => setData((d) => ({
    ...d,
    [key]: d[key].includes(v) ? d[key].filter(x => x !== v) : [...d[key], v]
  }));

  const totalSteps = 3; // 0: Basic, 1: Experience+Setup+Goals, 2: Health
  const progress = ((step + 1) / totalSteps) * 100;

  const validateStep = () => {
    if (step === 0) {
      if (!data.name.trim()) return "Please enter your name.";
      const a = parseInt(data.age, 10);
      if (!a || a < 14 || a > 60) return "Age must be between 14 and 60.";
      if (!data.height_cm || !data.weight_kg) return "Please enter height & weight.";
    }
    if (step === 1) {
      if (!data.duration_minutes || data.duration_minutes < 5) return "Duration must be at least 5 minutes.";
      if (data.goals.length === 0) return "Pick at least one goal.";
      if (data.targets.length === 0) return "Pick at least one workout target.";
    }
    if (step === 2 && !data.medical_conditions.trim()) {
      return "Please mention conditions/injuries — or tap 'None — all good'.";
    }
    return null;
  };

  const next = () => {
    const err = validateStep();
    if (err) return toast.error(err);
    if (step < totalSteps - 1) setStep(step + 1);
    else submit();
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        session_id: getSessionId(),
        name: data.name.trim(),
        gender: data.gender,
        age: parseInt(data.age, 10),
        height_cm: parseFloat(data.height_cm),
        weight_kg: parseFloat(data.weight_kg),
        experience: data.experience,
        goals: data.goals,
        targets: data.targets,
        duration_minutes: parseInt(data.duration_minutes, 10),
        location: data.location,
        equipment: data.location === "Home (With Equipment)" ? data.equipment : [],
        medical_conditions: data.medical_conditions.trim() || "none",
      };
      const plan = await generatePlan(payload);
      saveProfile({
        name: payload.name, gender: payload.gender, age: payload.age,
        height_cm: payload.height_cm, weight_kg: payload.weight_kg,
      });
      toast.success("Your plan is ready!");
      navigate(`/plan/${plan.id}`);
    } catch (e) {
      const msg = e?.response?.data?.detail || e.message || "Something went wrong.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main data-testid="intake-page" className="mx-auto max-w-2xl px-5 sm:px-6 py-8 sm:py-12">
      <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/50">
        <span>Step {step + 1} of {totalSteps}</span>
        <span className="text-green-400">{Math.round(progress)}%</span>
      </div>
      <div className="h-1 w-full bg-white/10 mb-8 overflow-hidden">
        <div className="h-full bg-green-500 transition-all" style={{ width: `${progress}%` }} />
      </div>

      <div className="grain border border-white/10 bg-[#0c0c0c] p-5 sm:p-8 animate-fade-up">
        {step === 0 && <StepBasics data={data} set={set} />}
        {step === 1 && <StepTraining data={data} set={set} toggle={toggle} />}
        {step === 2 && <StepHealth data={data} set={set} />}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          data-testid="intake-back-btn"
          onClick={() => step === 0 ? navigate("/") : setStep(step - 1)}
          disabled={submitting}
          className="btn-ghost inline-flex items-center gap-2 disabled:opacity-30"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <button
          data-testid="intake-next-btn"
          onClick={next}
          disabled={submitting}
          className="btn-primary inline-flex items-center gap-2 min-w-[160px] justify-center"
        >
          {submitting ? (
            <><Loader2 size={16} className="animate-spin" /> Generating…</>
          ) : step === totalSteps - 1 ? (
            <>Start Training <Zap size={16} /></>
          ) : (
            <>Continue <ArrowRight size={16} /></>
          )}
        </button>
      </div>
    </main>
  );
}

function Field({ label, children, testid }) {
  return (
    <label className="block" data-testid={testid}>
      <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-1.5">{label}</div>
      {children}
    </label>
  );
}

const inputCls = "w-full bg-transparent border border-white/15 px-3 py-2.5 rounded-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors text-sm";

function Chip({ active, onClick, children, testid }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testid}
      className={`px-3 py-1.5 text-sm rounded-sm border transition-colors ${
        active
          ? "bg-green-500 text-black border-green-500 font-semibold"
          : "border-white/15 text-white/80 hover:border-green-500/50 hover:text-green-400"
      }`}
    >
      {children}
    </button>
  );
}

function StepBasics({ data, set }) {
  const savedProfile = loadProfile();
  const firstName = savedProfile?.name?.trim()?.split(/\s+/)[0];
  return (
    <div className="space-y-5">
      {firstName && (
        <div
          data-testid="welcome-back-banner"
          className="border border-green-500/30 bg-green-500/[0.06] px-4 py-3 rounded-sm"
        >
          <div className="font-heading text-xl sm:text-2xl tracking-wide">
            Welcome back, <span className="text-green-400">{firstName}</span> 👋
          </div>
          <div className="text-sm text-white/65 mt-0.5">Let&apos;s build today&apos;s workout.</div>
        </div>
      )}
      <h2 className="font-heading text-3xl sm:text-4xl">TELL US ABOUT YOU</h2>
      <Field label="Name" testid="field-name">
        <input data-testid="input-name" className={inputCls} value={data.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Aarav" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Gender" testid="field-gender">
          <select data-testid="input-gender" className={inputCls} value={data.gender} onChange={(e) => set("gender", e.target.value)}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </Field>
        <Field label="Age (14–60)" testid="field-age">
          <input data-testid="input-age" type="number" min="14" max="60" className={inputCls} value={data.age} onChange={(e) => set("age", e.target.value)} placeholder="28" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Height (cm)" testid="field-height">
          <input data-testid="input-height" type="number" className={inputCls} value={data.height_cm} onChange={(e) => set("height_cm", e.target.value)} placeholder="170" />
        </Field>
        <Field label="Weight (kg)" testid="field-weight">
          <input data-testid="input-weight" type="number" className={inputCls} value={data.weight_kg} onChange={(e) => set("weight_kg", e.target.value)} placeholder="68" />
        </Field>
      </div>
    </div>
  );
}

function StepTraining({ data, set, toggle }) {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-3xl sm:text-4xl">YOUR TRAINING</h2>
      <p className="text-white/60 text-sm -mt-3">Tell us how you like to train today.</p>

      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-2">Experience level</div>
        <div className="grid grid-cols-3 gap-2">
          {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
            <Chip key={lvl} active={data.experience === lvl} onClick={() => set("experience", lvl)} testid={`exp-${lvl.toLowerCase()}`}>
              {lvl}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs uppercase tracking-[0.18em] text-white/60">Workout duration</div>
          <div
            data-testid="duration-badge"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500 text-black font-bold text-sm tabular-nums"
            style={{ boxShadow: "0 0 18px rgba(34,197,94,0.45)" }}
          >
            {data.duration_minutes} min
          </div>
        </div>
        <input
          data-testid="input-duration"
          type="range" min="10" max="90" step="5"
          value={data.duration_minutes}
          onChange={(e) => set("duration_minutes", parseInt(e.target.value, 10))}
          className="w-full accent-green-500"
        />
        <div className="flex justify-between text-xs text-white/40 mt-1">
          <span>10</span><span>30</span><span>60</span><span>90</span>
        </div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-2">Workout location</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {["Gym", "Home (No Equipment)", "Home (With Equipment)"].map((loc) => (
            <Chip key={loc} active={data.location === loc} onClick={() => set("location", loc)} testid={`location-${loc.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-+$/, '')}`}>
              {loc}
            </Chip>
          ))}
        </div>
      </div>

      {data.location === "Home (With Equipment)" && (
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-2">Equipment available</div>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT.map((e) => (
              <Chip key={e} active={data.equipment.includes(e)} onClick={() => toggle("equipment", e)} testid={`equipment-${e.toLowerCase().replace(/\s+/g, '-')}`}>{e}</Chip>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-white/5">
        <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-2 mt-4">Fitness goals (select 1+)</div>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Chip key={g} active={data.goals.includes(g)} onClick={() => toggle("goals", g)} testid={`goal-${g.toLowerCase().replace(/\s+/g, '-')}`}>{g}</Chip>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-white/60 mb-2">Workout targets (select 1+)</div>
        <div className="flex flex-wrap gap-2">
          {TARGETS.map((t) => (
            <Chip key={t} active={data.targets.includes(t)} onClick={() => toggle("targets", t)} testid={`target-${t.toLowerCase().replace(/\s+/g, '-')}`}>{t}</Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepHealth({ data, set }) {
  const isNone = data.medical_conditions.trim().toLowerCase() === "none";
  return (
    <div className="space-y-5">
      <h2 className="font-heading text-3xl sm:text-4xl">HEALTH &amp; SAFETY</h2>
      <div className="flex items-start gap-2 border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-200/90">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        <p>Mention any injury or medical condition (knee pain, back pain, BP, post-pregnancy, hernia, surgery, etc.), or tap the button below if you have none.</p>
      </div>

      <button
        type="button"
        data-testid="btn-none-all-good"
        onClick={() => set("medical_conditions", "none")}
        className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm border transition-all font-semibold text-sm ${
          isNone
            ? "bg-green-500 text-black border-green-500 shadow-[0_0_25px_rgba(34,197,94,0.45)]"
            : "border-green-500/40 text-green-300 hover:bg-green-500/10 hover:border-green-500"
        }`}
      >
        {isNone ? "✓ " : ""}None — all good
      </button>

      <div className="text-xs uppercase tracking-[0.18em] text-white/40">Or describe below</div>

      <Field label="Medical conditions / injuries" testid="field-medical">
        <textarea
          data-testid="input-medical"
          rows={4}
          className={inputCls}
          value={data.medical_conditions}
          onChange={(e) => set("medical_conditions", e.target.value)}
          placeholder="e.g. Mild lower back pain, hypertension"
        />
      </Field>
    </div>
  );
}
