import { MessageSquareText } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const showCTA = location.pathname === "/";

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-3xl border border-white/10 bg-zinc-950/80 px-4 py-3 shadow-[0_18px_70px_rgba(0,0,0,0.22)] backdrop-blur-2xl sm:px-5"
      >
        <Link to="/" title="Home" className="flex items-center gap-3">
          <img
          src="/logo.png"
          alt="Lumora"
          className="h-12 w-12 object-contain"
        />

          <span className="font-heading text-lg font-semibold tracking-tight bg-gradient-to-r from-zinc-50 via-violet-200 to-fuchsia-300 bg-clip-text text-transparent">
            Lumora
          </span>
        </Link>

        {showCTA ? (
          <Link
            to="/chat" title="Chat"
            alt="Chat"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-all duration-200 hover:scale-[1.02] hover:bg-zinc-100 hover:shadow-lg hover:shadow-violet-500/20 active:scale-[0.98]"
          >
            <MessageSquareText size={16} />
            Get Started
          </Link>
        ) : null}
      </nav>
    </header>
  );
}
