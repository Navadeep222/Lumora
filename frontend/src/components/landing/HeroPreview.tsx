import { FileText, MessageSquareText, Search, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

const messages = [
  {
    label: "You",
    text: "What are the main obligations in this agreement?",
  },
  {
    label: "Lumora",
    text: "The document highlights delivery timelines, confidentiality duties, and a renewal clause that requires 30 days notice.",
  },
];

export default function HeroPreview() {
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="relative mx-auto w-full max-w-5xl"
      initial={{ opacity: 0, y: 18 }}
      transition={{ delay: 0.15, duration: 0.6, ease: "easeOut" }}
    >
      <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-white/80 shadow-[0_30px_120px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/75 dark:shadow-[0_30px_120px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 dark:border-white/10 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-white/10 dark:text-zinc-300 sm:flex">
            <ShieldCheck size={14} />
            Source-grounded answers
          </div>
        </div>

        <div className="grid min-h-[30rem] lg:grid-cols-[280px_1fr]">
          <aside className="border-b border-black/10 bg-zinc-50/80 p-5 dark:border-white/10 dark:bg-white/[0.03] lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                Library
              </p>
              <Search size={17} className="text-zinc-400" />
            </div>

            <div className="mt-5 space-y-3">
              {["Contract.pdf", "Research Brief.pdf", "Board Notes.pdf"].map(
                (file, index) => (
                  <div
                    className={[
                      "flex items-center gap-3 rounded-2xl border p-3",
                      index === 0
                        ? "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-200"
                        : "border-transparent bg-white/60 text-zinc-600 dark:bg-white/[0.04] dark:text-zinc-300",
                    ].join(" ")}
                    key={file}
                  >
                    <FileText size={18} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{file}</p>
                      <p className="text-xs opacity-70">
                        {index === 0 ? "Indexed now" : "Ready"}
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </aside>

          <div className="flex flex-col p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
                <MessageSquareText size={20} />
              </div>
              <div>
                <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white">
                  Contract analysis
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  3 sources attached
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-1 flex-col gap-4">
              {messages.map((message, index) => (
                <div
                  className={[
                    "max-w-[42rem] rounded-3xl px-5 py-4 text-left",
                    index === 0
                      ? "ml-auto bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                      : "border border-black/10 bg-white text-zinc-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-200",
                  ].join(" ")}
                  key={message.label}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-60">
                    {message.label}
                  </p>
                  <p className="mt-2 text-sm leading-6">{message.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-black/10 bg-zinc-50 px-4 py-3 text-sm text-zinc-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
              Ask anything about the selected document...
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
