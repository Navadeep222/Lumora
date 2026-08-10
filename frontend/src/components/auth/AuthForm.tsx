import { ArrowRight, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../common/Button";
import Card from "../common/Card";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const isLogin = mode === "login";

  return (
    <section className="mx-auto grid min-h-[68vh] max-w-6xl gap-8 lg:grid-cols-[1fr_440px] lg:items-center">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-200">
          <Sparkles size={14} />
          Lumora account
        </div>
        <h1 className="mt-6 max-w-2xl font-heading text-5xl font-bold text-zinc-950 dark:text-white">
          Your AI document workspace, ready when you are.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
          This is a frontend-ready authentication surface. You can connect it to
          your preferred auth backend when the API is ready.
        </p>
        <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
          {["Source-aware answers", "Private workspaces"].map((item) => (
            <div
              className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white/60 px-4 py-3 text-sm font-semibold text-zinc-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200"
              key={item}
            >
              <ShieldCheck size={18} className="text-violet-500" />
              {item}
            </div>
          ))}
        </div>
      </div>

      <Card className="p-6 sm:p-8" elevated>
        <h2 className="font-heading text-3xl font-bold text-zinc-950 dark:text-white">
          {isLogin ? "Welcome back" : "Create your workspace"}
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {isLogin
            ? "Sign in to continue to Lumora."
            : "Start organizing documents with AI."}
        </p>

        <form className="mt-7 space-y-4">
          {!isLogin ? (
            <label className="block">
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                Name
              </span>
              <input
                className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                placeholder="Navadeep"
                type="text"
              />
            </label>
          ) : null}

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Email
            </span>
            <div className="relative mt-2">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                size={18}
              />
              <input
                className="h-12 w-full rounded-2xl border border-black/10 bg-white pl-11 pr-4 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                placeholder="you@example.com"
                type="email"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Password
            </span>
            <input
              className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              placeholder="••••••••"
              type="password"
            />
          </label>

          <Button className="w-full" size="lg">
            {isLogin ? "Sign in" : "Create account"}
            <ArrowRight size={18} />
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {isLogin ? "New to Lumora?" : "Already have an account?"}{" "}
          <Link
            className="font-semibold text-violet-600 hover:text-violet-500 dark:text-violet-300"
            to={isLogin ? "/signup" : "/login"}
          >
            {isLogin ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </Card>
    </section>
  );
}
