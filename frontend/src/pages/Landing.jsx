import { Link } from "react-router-dom";
import { Dumbbell, Leaf, ShieldCheck, Clock, ArrowRight, Sparkles } from "lucide-react";

const features = [
  { icon: Dumbbell, title: "Personalized", text: "Plans tuned to your goal, level & equipment." },
  { icon: Clock, title: "Time-efficient", text: "From 10-min HIIT to full 60-min sessions." },
  { icon: ShieldCheck, title: "Injury-aware", text: "Modifications for back pain, BP, post-pregnancy & more." },
  { icon: Leaf, title: "Plant-powered", text: "Built on Dr. Ashu's philosophy: consistency over intensity." },
];

export default function Landing() {
  return (
    <main data-testid="landing-page" className="relative">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-30"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1754475118668-64ac3f3b2559?crop=entropy&cs=srgb&fm=jpg&q=85&w=1600)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/85 to-black" />

        <div className="mx-auto max-w-6xl px-5 sm:px-6 pt-14 sm:pt-24 pb-16 sm:pb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-green-500/30 bg-green-500/5 text-green-400 text-xs uppercase tracking-[0.2em]">
            <Sparkles size={12} /> Fit India Movement · Dr. Ashu
          </div>

          <h1 className="mt-6 font-heading text-5xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-tight">
            BUILD STRENGTH.<br />
            <span className="text-green-400">POWERED BY PLANTS.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base sm:text-lg text-white/70">
            India's first plant-based bodybuilder Dr. Ashu trained an AI coach to design{" "}
            <span className="text-white">safe, science-based workouts</span> in seconds — for
            beginners, busy professionals, and athletes alike.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              to="/intake"
              data-testid="get-started-btn"
              className="btn-primary inline-flex items-center justify-center gap-2 group"
            >
              Generate my plan
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link to="/history" data-testid="see-history-btn" className="btn-ghost inline-flex items-center justify-center">
              See my history
            </Link>
          </div>

          <blockquote className="mt-12 max-w-xl border-l-2 border-green-500 pl-4 text-white/80 italic">
            "Consistency over intensity. Strength through discipline. Powered by plants."
            <div className="not-italic mt-2 text-xs uppercase tracking-[0.2em] text-green-400/80">— Dr. Ashu</div>
          </blockquote>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-6xl px-5 sm:px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              data-testid={`feature-card-${i}`}
              className="grain border border-white/10 bg-[#0c0c0c] p-5 hover:border-green-500/40 transition-colors"
            >
              <f.icon className="text-green-400" size={20} />
              <div className="mt-4 font-heading text-2xl tracking-wide">{f.title}</div>
              <p className="mt-1 text-sm text-white/60">{f.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 border border-green-500/20 bg-gradient-to-br from-green-500/5 to-transparent p-6 sm:p-8">
          <div className="font-heading text-3xl sm:text-4xl">READY IN UNDER A MINUTE.</div>
          <p className="mt-2 text-white/70 text-sm sm:text-base">
            Tell us your goal, time, and any injuries. We do the rest.
          </p>
          <Link
            to="/intake"
            data-testid="cta-bottom-btn"
            className="btn-primary mt-5 inline-flex items-center gap-2"
          >
            Start now <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
