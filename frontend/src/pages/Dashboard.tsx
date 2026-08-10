import {
  ArrowRight,
  FileText,
  MessageSquareText,
  Plus,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";

const metrics = [
  { label: "Documents", value: "12", hint: "3 indexed this week" },
  { label: "Questions", value: "148", hint: "Across active workspaces" },
  { label: "Saved hours", value: "31", hint: "Estimated reading time" },
];

const documents = [
  "Research Brief.pdf",
  "Product Strategy.pdf",
  "Legal Agreement.pdf",
  "Lecture Notes.pdf",
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-6 sm:p-8" elevated>
          <Badge>
            <Sparkles size={14} />
            Good afternoon
          </Badge>
          <h1 className="mt-5 max-w-2xl font-heading text-4xl font-bold text-zinc-950 dark:text-white sm:text-5xl">
            Bring a document in. Leave with the answer.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-600 dark:text-zinc-400">
            Lumora is ready for upload, indexing, and focused document chat.
            Backend wiring can plug into these surfaces without reshaping the UI.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/upload">
                <UploadCloud size={17} />
                Upload document
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/chat">
                <MessageSquareText size={17} />
                Continue chat
              </Link>
            </Button>
          </div>
        </Card>

        <Card className="p-5" elevated>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white">
              Quick actions
            </h2>
            <Plus size={18} className="text-zinc-400" />
          </div>
          <div className="mt-5 space-y-3">
            {[
              ["Upload a PDF", "/upload"],
              ["Ask a question", "/chat"],
              ["Review recent docs", "/dashboard"],
            ].map(([label, href]) => (
              <Link
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm font-semibold text-zinc-700 transition hover:border-violet-500/30 hover:text-violet-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:text-violet-200"
                key={label}
                to={href}
              >
                {label}
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <Card className="p-5" key={metric.label}>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              {metric.label}
            </p>
            <p className="mt-3 font-heading text-4xl font-bold text-zinc-950 dark:text-white">
              {metric.value}
            </p>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              {metric.hint}
            </p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-5" elevated>
          <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white">
            Recent documents
          </h2>
          <div className="mt-5 divide-y divide-black/10 dark:divide-white/10">
            {documents.map((document) => (
              <div className="flex items-center gap-4 py-4" key={document}>
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-500/10 text-violet-600 dark:bg-violet-300/10 dark:text-violet-200">
                  <FileText size={19} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                    {document}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Indexed and ready to chat
                  </p>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link to="/chat">Open</Link>
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5" elevated>
          <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white">
            Suggested prompt
          </h2>
          <div className="mt-5 rounded-3xl bg-zinc-950 p-5 text-white dark:bg-white dark:text-zinc-950">
            <p className="text-sm leading-7">
              Summarize the key claims, risks, and action items in this
              document. Use concise bullets.
            </p>
          </div>
          <Button asChild className="mt-5 w-full" variant="secondary">
            <Link to="/chat">Use in chat</Link>
          </Button>
        </Card>
      </section>
    </div>
  );
}
