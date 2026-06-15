import { MessageCircle, Instagram, Leaf, Zap } from "lucide-react";

const WHATSAPP_URL = "https://wa.me/918431885412";
const INSTAGRAM_URL = "https://instagram.com/ashwasun_fit/";

export default function CoachCTA() {
  return (
    <section data-testid="coach-cta" className="mt-10">
      {/* Main CTA card */}
      <div className="relative overflow-hidden border border-green-500/25 bg-gradient-to-br from-green-500/10 via-green-500/5 to-transparent p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full bg-green-500/25 blur-3xl"
        />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-green-500/40 bg-green-500/10 text-green-300 text-[10px] uppercase tracking-[0.22em]">
            <Zap size={11} /> Level up
          </div>
          <h3 className="mt-4 font-heading text-4xl sm:text-5xl tracking-tight">
            WANT FASTER <span className="text-green-400">RESULTS?</span>
          </h3>
          <p className="mt-3 text-white/75 max-w-xl">
            Get personalized coaching, muscle-building meal plans, accountability,
            and direct guidance from Dr. Ashu.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a
              data-testid="whatsapp-cta-btn"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-sm bg-green-500 text-black font-bold hover:-translate-y-0.5 transition-transform"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(74,222,128,0.6), 0 0 30px rgba(34,197,94,0.5)",
              }}
            >
              <MessageCircle size={18} />
              Contact Dr. Ashu on WhatsApp
            </a>
            <a
              data-testid="instagram-cta-btn"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-sm bg-black text-white font-semibold border border-white/20 hover:border-green-500/60 hover:-translate-y-0.5 transition-all"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #0a0a0a 0%, #111 50%, #0a0a0a 100%)",
              }}
            >
              <Instagram size={18} className="text-green-400" />
              Follow Dr. Ashu on Instagram
            </a>
          </div>
        </div>
      </div>

      {/* Trust section */}
      <div
        data-testid="trust-section"
        className="mt-8 text-center border-t border-white/5 pt-8"
      >
        <div className="font-heading text-2xl tracking-wide">
          Built by Dr. Ashu <Leaf className="inline text-green-400" size={18} />
        </div>
        <div className="mt-1 text-sm text-white/60">India&apos;s Plant-Based Strength Coach</div>
        <div className="mt-1 text-xs uppercase tracking-[0.22em] text-green-400/80">
          Fit India Movement
        </div>
      </div>
    </section>
  );
}
