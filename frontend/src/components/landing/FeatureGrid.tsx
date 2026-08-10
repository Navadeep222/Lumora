import {
  BrainCircuit,
  Files,
  MessageSquareText,
  ScanSearch,
} from "lucide-react";
import Card from "../common/Card";

const features = [
  {
    icon: Files,
    title: "Document workspace",
    body: "Keep uploaded PDFs, extracted context, and active conversations in one focused surface.",
  },
  {
    icon: ScanSearch,
    title: "Context retrieval",
    body: "Lumora searches your indexed chunks before answering, so responses stay tied to the document.",
  },
  {
    icon: MessageSquareText,
    title: "AI conversation",
    body: "Ask follow-up questions naturally and move from broad summaries to exact details quickly.",
  },
  {
    icon: BrainCircuit,
    title: "Research flow",
    body: "Built for students, analysts, builders, and teams who need clarity from dense material.",
  },
];

export default function FeatureGrid() {
  return (
    <section className="mt-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-300">
          Why Lumora
        </p>
        <h2 className="mt-4 font-heading text-4xl font-bold text-zinc-950 dark:text-white sm:text-5xl">
          A calmer way to work with complex files.
        </h2>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {features.map((feature) => (
          <Card className="p-6" elevated key={feature.title}>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
              <feature.icon size={22} />
            </div>
            <h3 className="mt-6 font-heading text-2xl font-semibold text-zinc-950 dark:text-white">
              {feature.title}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-600 dark:text-zinc-400">
              {feature.body}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
