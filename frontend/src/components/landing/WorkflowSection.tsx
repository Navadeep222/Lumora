import { ArrowRight, FileUp, MessageCircle, Sparkles } from "lucide-react";

const steps = [
  {
    icon: FileUp,
    title: "Upload",
    body: "Add a PDF and let Lumora extract the source text.",
  },
  {
    icon: Sparkles,
    title: "Index",
    body: "The backend chunks your document and stores searchable embeddings.",
  },
  {
    icon: MessageCircle,
    title: "Ask",
    body: "Chat against the document and get focused, contextual answers.",
  },
];

export default function WorkflowSection() {
  return (
    <section className="mt-24 rounded-[2rem] border border-black/10 bg-zinc-950 p-6 text-white shadow-[0_28px_90px_rgba(15,23,42,0.22)] dark:border-white/10 dark:bg-white/[0.06] sm:p-8">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200 dark:text-cyan-300">
            Workflow
          </p>
          <h2 className="mt-4 font-heading text-4xl font-bold sm:text-5xl">
            From dense PDF to useful answer in minutes.
          </h2>
          <p className="mt-5 text-base leading-8 text-zinc-300">
            Lumora keeps the interaction simple while the retrieval pipeline
            handles extraction, chunking, embeddings, and answer generation.
          </p>
        </div>

        <div className="grid gap-3">
          {steps.map((step, index) => (
            <div
              className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/8 p-4"
              key={step.title}
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-zinc-950">
                <step.icon size={21} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-zinc-300">
                  {step.body}
                </p>
              </div>
              {index < steps.length - 1 ? (
                <ArrowRight
                  className="hidden text-zinc-500 sm:block"
                  size={19}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
