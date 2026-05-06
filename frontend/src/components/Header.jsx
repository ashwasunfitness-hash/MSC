import { Link, useLocation } from "react-router-dom";
import { Leaf, History as HistoryIcon } from "lucide-react";

export default function Header() {
  const loc = useLocation();
  return (
    <header
      data-testid="app-header"
      className="sticky top-0 z-50 border-b border-white/5 bg-black/70 backdrop-blur-xl"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" data-testid="header-logo" className="flex items-center gap-2 group">
          <div className="grid place-items-center h-8 w-8 rounded-sm bg-green-500 text-black">
            <Leaf size={18} strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="font-heading text-xl tracking-wide">MY STRENGTH COACH</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-green-400/80">Built by Dr. Ashu</div>
          </div>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/history"
            data-testid="nav-history-link"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-sm text-sm border transition-colors
              ${loc.pathname === "/history"
                ? "border-green-500 text-green-400"
                : "border-white/10 text-white/70 hover:text-green-400 hover:border-green-500/40"}`}
          >
            <HistoryIcon size={15} />
            <span className="hidden sm:inline">History</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
