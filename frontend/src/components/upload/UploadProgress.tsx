import { CheckCircle2, Loader2 } from "lucide-react";

type UploadProgressProps = {
  description?: string;
  fileName?: string;
  progress?: number;
};

export default function UploadProgress({
  description,
  fileName = "Document.pdf",
  progress = 100,
}: UploadProgressProps) {
  const isComplete = progress >= 100;

  return (
    <div className="rounded-3xl border border-black/10 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.05]">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">
            {fileName}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {description ?? (isComplete ? "Ready for indexing" : "Preparing upload")}
          </p>
        </div>
        {isComplete ? (
          <CheckCircle2 className="text-emerald-500" size={22} />
        ) : (
          <Loader2 className="animate-spin text-violet-500" size={22} />
        )}
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
