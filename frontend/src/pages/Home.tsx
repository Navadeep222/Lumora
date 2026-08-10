import { ArrowRight, FileText, Library, MessageSquareText } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";

const features = [
  {
    icon: Library,
    title: "Document library",
    body: "Keep your PDFs organized in one quiet workspace.",
  },
  {
    icon: FileText,
    title: "Multi-doc context",
    body: "Ask across several files without switching views.",
  },
  {
    icon: MessageSquareText,
    title: "Focused answers",
    body: "Get clear responses from the documents you choose.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex h-[calc(100vh-5.5rem)] max-w-5xl flex-col pt-8 overflow-hidden px-4 sm:px-6 lg:px-8">      
    <section className="pt-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-300">
          AI-Powered Document Intelligence
        </p>

        <h1 className="mt-3 text-5xl font-heading font-semibold tracking-tight text-white sm:text-6xl">
          What would you like to understand today?
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-zinc-400 ">
          Upload documents, ask questions, and discover insights instantly.
        </p>

        <Button asChild className="mt-14 transition-all duration-200
hover:scale-[1.02]
hover:shadow-lg hover:shadow-violet-500/20
active:scale-[0.98] mb-8" >
          <Link to="/chat">
            Get Started
            <ArrowRight size={18} />
          </Link>
        </Button>
      </section>

      <section className="mt-12 grid gap-5 sm:grid-cols-3">
        {features.map((feature) => (
          <Card
            className="group p-5 transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/20 hover:bg-white/[0.07] hover:shadow-xl hover:shadow-violet-500/10"
            key={feature.title}
          >
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/[0.06] text-violet-200 transition-all duration-300 group-hover:bg-violet-500/10 group-hover:shadow-md group-hover:shadow-violet-500/20">
              <feature.icon size={20} />
            </div>

            <h2 className="mt-4 font-heading text-lg font-semibold text-white">
              {feature.title}
            </h2>

            <p className="mt-2 text-sm leading-7 text-zinc-400">
              {feature.body}
            </p>
          </Card>
        ))}
      </section>
    </div>
  );
}
